import heic2any from "heic2any";

const MAX_DIMENSION = 1200;
const MAX_UPLOAD_BYTES = 950_000;

function isHeic(file: File) {
  return /image\/hei[cf]/i.test(file.type) || /\.(hei[cf])$/i.test(file.name);
}

async function decodeImage(blob: Blob, fileName: string): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.decoding = "async";
    image.src = objectUrl;
    await image.decode();
    return image;
  } catch {
    throw new Error(`تعذر فتح الصورة ${fileName}`);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function canvasBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("تعذر ضغط الصورة"))),
      "image/jpeg",
      quality,
    );
  });
}

export async function compressStoreImage(file: File): Promise<File> {
  let source: Blob = file;
  if (isHeic(file)) {
    const converted = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.88,
    });
    source = Array.isArray(converted) ? converted[0] : converted;
  }

  const image = await decodeImage(source, file.name);
  let width = image.naturalWidth;
  let height = image.naturalHeight;
  const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("المتصفح لا يدعم ضغط الصور");

  for (let dimensionAttempt = 0; dimensionAttempt < 8; dimensionAttempt += 1) {
    canvas.width = width;
    canvas.height = height;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    for (const quality of [0.86, 0.76, 0.66, 0.56, 0.46, 0.36]) {
      const blob = await canvasBlob(canvas, quality);
      if (blob.size < MAX_UPLOAD_BYTES && blob.type === "image/jpeg") {
        const baseName = file.name.replace(/\.[^.]+$/, "") || "product-image";
        return new File([blob], `${baseName}.jpg`, {
          type: "image/jpeg",
          lastModified: Date.now(),
        });
      }
    }

    width = Math.max(1, Math.floor(width * 0.82));
    height = Math.max(1, Math.floor(height * 0.82));
  }

  throw new Error("تعذر ضغط الصورة إلى أقل من 1 ميغابايت");
}
