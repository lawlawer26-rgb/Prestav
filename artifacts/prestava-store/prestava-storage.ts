import { Readable } from "node:stream";
import type { IRouter, Request, Response } from "express";
import { Router } from "express";
import {
  RequestAdminUploadUrlBody,
  RequestAdminUploadUrlResponse,
  RequestReceiptUploadUrlBody,
  RequestReceiptUploadUrlResponse,
} from "@workspace/api-zod";
import {
  ObjectNotFoundError,
  ObjectStorageService,
} from "../lib/objectStorage";
import { requireAdmin } from "../lib/admin-auth";
import {
  getOrderById,
  getReferencedStoreAsset,
} from "../lib/prestava";
import { verifySignedReceiptUrl } from "../lib/order-notifications";

const router: IRouter = Router();
const storage = new ObjectStorageService();
const MAX_UPLOADS_PER_WINDOW = 8;
const UPLOAD_WINDOW_MS = 15 * 60 * 1000;
const uploadRequests = new Map<string, { count: number; expiresAt: number }>();
const ALLOWED_IMAGES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_RECEIPTS = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

export class UploadedFileValidationError extends Error {}

function rateLimitPublicUpload(req: Request, res: Response) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const current = uploadRequests.get(key);
  if (!current || now >= current.expiresAt) {
    uploadRequests.set(key, {
      count: 1,
      expiresAt: now + UPLOAD_WINDOW_MS,
    });
    return false;
  }
  current.count += 1;
  if (current.count > MAX_UPLOADS_PER_WINDOW) {
    res.status(429).json({ error: "تم تجاوز عدد محاولات رفع الملفات" });
    return true;
  }
  return false;
}

function sendObjectResponse(res: Response, response: globalThis.Response) {
  res.status(response.status);
  response.headers.forEach((value, key) => res.setHeader(key, value));
  if (!response.body) {
    res.end();
    return;
  }
  Readable.fromWeb(response.body as ReadableStream<Uint8Array>).pipe(res);
}

function sendStorageUnavailable(req: Request, res: Response, error: unknown) {
  req.log.error({ err: error }, "Prestava object storage is unavailable");
  res.status(503).json({
    error: "تخزين الملفات غير جاهز. أعد المحاولة بعد إعداد مساحة التخزين.",
  });
}

async function makeUploadUrl() {
  const uploadURL = await storage.getObjectEntityUploadURL();
  const objectPath = storage.normalizeObjectEntityPath(uploadURL);
  if (!/^\/objects\/uploads\/[a-f0-9-]{36}$/i.test(objectPath)) {
    throw new Error("Upload service returned an invalid object path");
  }
  return { uploadURL, objectPath };
}

export async function assertUploadedFile(
  objectPath: string,
  allowedTypes: Set<string>,
  maxBytes = 5 * 1024 * 1024,
) {
  const objectFile = await storage.getObjectEntityFile(objectPath);
  const [metadata] = await objectFile.getMetadata();
  if (!metadata.contentType || !allowedTypes.has(metadata.contentType)) {
    throw new UploadedFileValidationError(
      "Uploaded file type does not match the allowed type",
    );
  }
  const size = Number(metadata.size);
  if (!Number.isFinite(size) || size < 1 || size > maxBytes) {
    throw new UploadedFileValidationError(
      "Uploaded file size is outside the allowed range",
    );
  }
}

router.post(
  "/admin/uploads/request-url",
  requireAdmin,
  async (req, res) => {
    const parsed = RequestAdminUploadUrlBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "بيانات الملف غير صالحة" });
      return;
    }
    if (
      !["product", "background"].includes(parsed.data.purpose) ||
      !ALLOWED_IMAGES.has(parsed.data.contentType)
    ) {
      res.status(400).json({ error: "يُسمح برفع صور JPG أو PNG أو WebP فقط" });
      return;
    }

    try {
      const data = RequestAdminUploadUrlResponse.parse(
        await makeUploadUrl(),
      );
      res.json(data);
    } catch (error) {
      sendStorageUnavailable(req, res, error);
    }
  },
);

router.post("/receipt-uploads/request-url", async (req, res) => {
  if (rateLimitPublicUpload(req, res)) return;
  const parsed = RequestReceiptUploadUrlBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "بيانات إيصال التحويل غير صالحة" });
    return;
  }
  if (
    parsed.data.purpose !== "receipt" ||
    !ALLOWED_RECEIPTS.has(parsed.data.contentType)
  ) {
    res.status(400).json({ error: "نوع ملف الإيصال غير مدعوم" });
    return;
  }

  try {
    const data = RequestReceiptUploadUrlResponse.parse(
      await makeUploadUrl(),
    );
    res.json(data);
  } catch (error) {
    sendStorageUnavailable(req, res, error);
  }
});

router.get("/storage/objects/*path", async (req, res) => {
  const raw = req.params.path;
  const path = Array.isArray(raw) ? raw.join("/") : raw;
  const objectPath = `/objects/${path}`;
  if (!/^\/objects\/uploads\/[a-f0-9-]{36}$/i.test(objectPath)) {
    res.status(404).json({ error: "الملف غير موجود" });
    return;
  }

  try {
    if (!(await getReferencedStoreAsset(objectPath))) {
      res.status(404).json({ error: "الملف غير موجود" });
      return;
    }
    const objectFile = await storage.getObjectEntityFile(objectPath);
    sendObjectResponse(res, await storage.downloadObject(objectFile, 86_400));
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      res.status(404).json({ error: "الملف غير موجود" });
      return;
    }
    sendStorageUnavailable(req, res, error);
  }
});

async function sendOrderReceipt(orderId: number, req: Request, res: Response) {
  const order = await getOrderById(orderId);
  if (!order?.receiptPath) {
    res.status(404).json({ error: "إيصال التحويل غير موجود" });
    return;
  }
  try {
    const objectFile = await storage.getObjectEntityFile(order.receiptPath);
    sendObjectResponse(res, await storage.downloadObject(objectFile, 300));
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      res.status(404).json({ error: "إيصال التحويل غير موجود" });
      return;
    }
    sendStorageUnavailable(req, res, error);
  }
}

router.get(
  "/admin/orders/:orderId/receipt",
  requireAdmin,
  async (req, res) => {
    const orderId = Number(req.params.orderId);
    if (!Number.isSafeInteger(orderId) || orderId < 1) {
      res.status(400).json({ error: "رقم الطلب غير صالح" });
      return;
    }
    await sendOrderReceipt(orderId, req, res);
  },
);

router.get("/public/order-receipts/:orderId", async (req, res) => {
  const orderId = Number(req.params.orderId);
  const expiresAt = Number(req.query.expires);
  const signature = String(req.query.signature || "");
  if (
    !Number.isSafeInteger(orderId) ||
    orderId < 1 ||
    !verifySignedReceiptUrl(orderId, expiresAt, signature)
  ) {
    res.status(403).json({ error: "رابط الإيصال غير صالح أو منتهي الصلاحية" });
    return;
  }
  await sendOrderReceipt(orderId, req, res);
});

export default router;
