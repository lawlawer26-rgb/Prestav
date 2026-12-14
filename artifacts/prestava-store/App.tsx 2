import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import {
  useGetStorefront, useListProducts, useCreateOrder, useGetAdminSession, useAdminLogin, useAdminLogout,
  useGetAdminOverview, useListAdminOrders, useUpdateOrderStatus, useGetAdminOrderReceipt,
  useListAdminProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, useGetAdminSettings,
  useUpdateAdminSettings, useRequestAdminUploadUrl, useRequestReceiptUploadUrl,
  useTrackOrders,
  getGetStorefrontQueryKey, getListProductsQueryKey, getGetAdminSessionQueryKey,
  getGetAdminOverviewQueryKey, getListAdminOrdersQueryKey, getGetAdminOrderQueryKey,
  getGetAdminOrderReceiptQueryKey, getListAdminProductsQueryKey, getGetAdminSettingsQueryKey,
} from '@workspace/api-client-react';
import type { AdminOrder, OrderConfirmation, OrderTracking, Product, ProductInput, ProductUpdate, SettingsUpdate, StorefrontSettings } from '@workspace/api-client-react';
import {
  ArrowLeft, BadgeCheck, Check, ChevronDown, Clipboard, Clock3,
  CreditCard, Eye, FileImage, Heart, ImagePlus, LoaderCircle, LockKeyhole, LogOut,
  Menu, PackageCheck, Phone, Plus, Search, ShieldCheck, ShoppingBag, Sparkles, Star,
  ShoppingCart, Trash2, Upload, Wallet, X, Pencil, RefreshCw, Settings, Boxes, ChartNoAxesCombined,
} from 'lucide-react';
import { compressStoreImage } from '@/lib/image-compression';

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } });
const LOGO = '/prestava-logo.png';
const STATUSES = ['قيد المراجعة', 'قيد التجهيز', 'تم الشحن', 'تم التوصيل'] as const;
type Status = (typeof STATUSES)[number];
const money = (n: number) => `${Number(n || 0).toFixed(2)} د.أ`;
const statusClass = (status: string) => status === 'تم التوصيل' ? 'delivered' : status === 'قيد المراجعة' ? 'await' : '';
type CartLine = { productId: number; quantity: number };
type CheckoutLine = { product: Product; quantity: number };
const CART_KEY = 'prestava-cart-v1';

function readCart(): CartLine[] {
  try {
    const stored = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (!Array.isArray(stored)) return [];
    return stored.filter((item): item is CartLine =>
      Number.isInteger(item?.productId) && item.productId > 0 &&
      Number.isInteger(item?.quantity) && item.quantity > 0 && item.quantity <= 99,
    );
  } catch {
    return [];
  }
}

function orderWhatsAppUrl(order: OrderConfirmation) {
  const ownerPhone = (order.whatsappPhone || '').replace(/\D/g, '');
  const paymentLabel = order.paymentMethod === 'cliq' ? 'كليك' : 'نقداً عند الاستلام';
  const lines = [
    'طلب جديد من متجر Prestava',
    `رقم الطلب: #${order.id}`,
    `اسم العميل: ${order.customerName}`,
    `هاتف العميل: ${order.customerPhone}`,
    `المدينة / العنوان: ${order.deliveryAddress}`,
    'المنتجات:',
    ...order.items.map(item => `• ${item.productTitle} × ${item.quantity} — ${money(item.totalJod)}`),
    `الإجمالي: ${money(order.totalJod)}`,
    `طريقة الدفع: ${paymentLabel}`,
  ];
  return `https://wa.me/${ownerPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function Brand({ compact = false }: { compact?: boolean }) {
  return <div className="flex items-center gap-3" dir="rtl"><img src={LOGO} alt="شعار Prestava" className="logo-mark" /><div><div className="font-extrabold text-[#0038A8] text-xl leading-tight">Prestava</div>{!compact && <div className="text-[10px] text-slate-500 tracking-wide">عناية يومية، بابتسامة أردنية</div>}</div></div>;
}
function LoadingGrid() { return <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{[1,2,3,4,5,6].map(i=><div key={i} className="rounded-3xl overflow-hidden bg-white border border-slate-100"><div className="skeleton h-48"/><div className="p-4 space-y-3"><div className="skeleton h-4 rounded w-3/4"/><div className="skeleton h-4 rounded w-1/2"/><div className="skeleton h-10 rounded-xl"/></div></div>)}</div>; }
function Alert({ children, onRetry }: { children: string; onRetry?:()=>void }) { return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800 flex items-center justify-between gap-3" role="alert"><span>{children}</span>{onRetry&&<button data-testid="button-retry" onClick={onRetry} className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-bold">إعادة المحاولة</button>}</div>; }
function CopyField({ label, value }: { label:string; value:string }) {
  const [copied,setCopied]=useState(false);
  async function copy() {
    if (!value) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const input = document.createElement('textarea');
        input.value = value;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.append(input);
        input.select();
        const succeeded = document.execCommand('copy');
        input.remove();
        if (!succeeded) throw new Error('copy failed');
      }
      setCopied(true);
      window.setTimeout(()=>setCopied(false),1800);
    } catch {
      setCopied(false);
    }
  }
  return <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2.5"><div className="min-w-0"><div className="text-[11px] text-slate-500">{label}</div><div dir="ltr" className="truncate font-bold text-[#0038A8]">{value || 'غير محدد'}</div></div><div className="flex shrink-0 items-center gap-2">{copied&&<span role="status" className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700">تم النسخ</span>}<button type="button" aria-label={`نسخ ${label}`} data-testid="button-copy" className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#0038A8] hover:bg-blue-100" onClick={copy}><Clipboard size={15}/> نسخ</button></div></div>;
}

function Storefront() {
  const {data: settings, isLoading: settingsLoading, isError: settingsError, refetch: refetchSettings} = useGetStorefront();
  const {data: products, isLoading, isError, refetch} = useListProducts();
  const [selected,setSelected]=useState<Product|null>(null);
  const [search,setSearch]=useState('');
  const [order,setOrder]=useState<OrderConfirmation|null>(null);
  const [mobileOpen,setMobileOpen]=useState(false);
  const [cart,setCart]=useState<CartLine[]>(readCart);
  const [cartOpen,setCartOpen]=useState(false);
  const [cartCheckout,setCartCheckout]=useState(false);
  useEffect(()=>{try{localStorage.setItem(CART_KEY,JSON.stringify(cart))}catch{}},[cart]);
  useEffect(()=>{if(products)setCart(current=>current.filter(line=>products.some(product=>product.id===line.productId)))},[products]);
  const cartItems=useMemo(()=>cart.flatMap(line=>{const product=products?.find(p=>p.id===line.productId);return product?[{product,quantity:line.quantity}]:[]}),[cart,products]);
  const cartCount=cart.reduce((sum,line)=>sum+line.quantity,0);
  const cartTotal=cartItems.reduce((sum,line)=>sum+line.product.priceJod*line.quantity,0);
  function addToCart(product:Product){setCart(current=>{const line=current.find(item=>item.productId===product.id);return line?current.map(item=>item.productId===product.id?{...item,quantity:Math.min(99,item.quantity+1)}:item):[...current,{productId:product.id,quantity:1}]});setCartOpen(true)}
  function updateCart(productId:number,change:number){setCart(current=>current.flatMap(line=>{if(line.productId!==productId)return[line];const quantity=line.quantity+change;return quantity<1?[]:[{...line,quantity:Math.min(99,quantity)}]}))}
  const visible=useMemo(()=> (products||[]).filter(p=>p.isActive && `${p.title} ${p.description}`.toLowerCase().includes(search.toLowerCase())),[products,search]);
  const background = settings?.backgroundImageUrl ? {backgroundImage:`linear-gradient(rgba(0,32,100,${Math.min(.9,(settings.backgroundOverlay||35)/100)}),rgba(0,32,100,${Math.min(.9,(settings.backgroundOverlay||35)/100)})),url("${settings.backgroundImageUrl}")`,backgroundSize:'cover',backgroundPosition:'center'} : undefined;
  return <main className="site-shell" dir="rtl">
    <div className="top-strip px-4 py-2.5 text-center">توصيل سريع لجميع محافظات الأردن <span className="mx-2 opacity-50">•</span> الدفع عند الاستلام أو عبر كليك</div>
    <header className="store-header">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
        <a href="/" className="no-underline"><Brand/></a>
        <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-600 md:flex"><a href="#products" className="hover:text-[#0038A8]">المنتجات</a><a href="#why" className="hover:text-[#0038A8]">لماذا Prestava؟</a><a href="#delivery" className="hover:text-[#0038A8]">التوصيل والدفع</a><a href="/track" className="hover:text-[#0038A8]">تتبع طلبك</a></nav>
        <div className="flex items-center gap-2"><button data-testid="button-open-cart" onClick={()=>setCartOpen(true)} aria-label={`السلة، ${cartCount} منتجات`} className="relative rounded-xl border border-blue-100 bg-white p-2.5 text-[#0038A8] hover:bg-blue-50"><ShoppingCart size={20}/><span className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#16a7b8] px-1 text-[10px] font-extrabold text-white">{cartCount}</span></button><a href="#products" className="btn-primary hidden rounded-xl px-5 py-3 text-sm font-bold md:inline-flex">تسوّق الآن <ArrowLeft size={16} className="mr-2"/></a><button data-testid="button-menu" onClick={()=>setMobileOpen(!mobileOpen)} className="rounded-xl border border-slate-200 p-2 text-[#0038A8] md:hidden" aria-label="القائمة">{mobileOpen?<X/>:<Menu/>}</button></div>
      </div>
      {mobileOpen&&<div className="grid gap-1 border-t border-slate-100 px-5 py-3 text-sm font-bold md:hidden"><a onClick={()=>setMobileOpen(false)} href="#products" className="py-2">المنتجات</a><a onClick={()=>setMobileOpen(false)} href="#why" className="py-2">لماذا Prestava؟</a><a onClick={()=>setMobileOpen(false)} href="#delivery" className="py-2">التوصيل والدفع</a><a onClick={()=>setMobileOpen(false)} href="/track" className="py-2">تتبع طلبك</a></div>}
    </header>
    <section className="hero-surface text-white" style={background}>
      <div className="hero-orbit -left-28 top-[-80px] h-[480px] w-[700px]"/><div className="hero-orbit left-[-40px] top-[-28px] h-[370px] w-[560px]"/>
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 px-5 py-16 md:min-h-[510px] md:grid-cols-[1.1fr_.9fr] md:px-10 md:py-20">
        <div className="reveal">
          <div className="mb-5 flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold"><Sparkles size={15}/> ابتسامة واثقة تبدأ من هنا</div>
          <h1 className="display-ar max-w-2xl text-4xl font-bold leading-[1.55] md:text-6xl">كل ما تحتاجه<br/><span className="text-[#9ceaf1]">لابتسامة صحية</span></h1>
          <p className="mt-5 max-w-lg text-base leading-8 text-blue-100 md:text-lg">منتجات عناية بالفم مختارة بعناية، تصلك لباب بيتك في الأردن. اطلب بسهولة وادفع بالطريقة التي تناسبك.</p>
          <a href="#products" className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-white px-6 py-4 font-extrabold text-[#0038A8] shadow-lg shadow-blue-950/20 transition hover:-translate-y-1">اكتشف المنتجات <ArrowLeft size={18}/></a>
          <div className="mt-8 flex items-center gap-5 text-xs text-blue-100"><span className="flex items-center gap-2"><ShieldCheck size={16}/> منتجات موثوقة</span><span className="flex items-center gap-2"><PackageCheck size={16}/> توصيل لبابك</span></div>
        </div>
        <div className="relative mx-auto flex h-[300px] w-full max-w-[440px] items-center justify-center md:h-[390px]">
          <div className="absolute h-[270px] w-[270px] rounded-full bg-white/10 blur-[1px] md:h-[350px] md:w-[350px]"/>
          <img src={LOGO} alt="شعار Prestava" className="hero-product relative z-10 h-[290px] w-[290px] rounded-[42px] object-cover md:h-[370px] md:w-[370px]"/>
          <div className="absolute bottom-5 right-1 rounded-2xl border border-white/25 bg-white/15 px-4 py-3 text-sm font-bold backdrop-blur-md md:right-0">عناية يومية، بكل سهولة</div>
        </div>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      <div className="grid grid-cols-2 gap-3 rounded-3xl border border-blue-100 bg-white p-4 shadow-sm md:grid-cols-4 md:p-6">
        {[{icon:ShieldCheck,title:'اختيار موثوق',text:'منتجات عناية مختارة'},{icon:PackageCheck,title:'توصيل محلي',text:'لكل أنحاء الأردن'},{icon:Wallet,title:'دفع مرن',text:'كاش أو كليك'},{icon:Heart,title:'نهتم بابتسامتك',text:'خدمة قريبة منك'}].map(({icon:Icon,title,text})=><div key={title} className="flex items-center gap-3 p-2"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-[#0038A8]"><Icon size={20}/></div><div><div className="text-sm font-extrabold text-slate-800">{title}</div><div className="mt-1 text-[11px] text-slate-500">{text}</div></div></div>)}
      </div>
    </section>
    <section id="products" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-20 pt-12 md:px-8">
      <div className="mb-7 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div><div className="section-kicker">تسوّق Prestava</div><h2 className="display-ar mt-2 text-3xl font-bold text-slate-900 md:text-4xl">عناية تستحقها ابتسامتك</h2><p className="mt-3 text-sm text-slate-500">منتجات يومية مختارة لتجعل روتينك أسهل وأفضل.</p></div>
        <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 md:w-72"><Search size={18} className="text-slate-400"/><input data-testid="input-product-search" className="w-full bg-transparent text-sm outline-none" placeholder="ابحث عن منتج..." value={search} onChange={e=>setSearch(e.target.value)}/></label>
      </div>
      {isLoading?<LoadingGrid/>:isError?<Alert onRetry={()=>refetch()}>تعذر تحميل المنتجات. تحقق من اتصالك ثم أعد المحاولة.</Alert>:visible.length===0?<div className="rounded-3xl border border-dashed border-blue-200 bg-white px-6 py-16 text-center"><ShoppingBag size={34} className="mx-auto text-blue-300"/><h3 className="mt-4 text-lg font-bold">لا توجد منتجات مطابقة</h3><p className="mt-2 text-sm text-slate-500">جرّب البحث بكلمات أخرى أو عد لاحقاً.</p></div>:<div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
        {visible.map((p,i)=><article key={p.id} className={`product-card reveal delay-${(i%3)+1} overflow-hidden rounded-[22px] border border-slate-100 bg-white`} data-testid={`card-product-${p.id}`}>
          <button onClick={()=>setSelected(p)} data-testid={`button-product-${p.id}`} className="product-img relative block aspect-square w-full overflow-hidden p-4 text-right">
            {p.imageUrl?<img src={p.imageUrl} alt={p.title} className="h-full w-full object-contain mix-blend-multiply transition duration-500 hover:scale-105"/>:<div className="grid h-full place-items-center text-blue-200"><ShoppingBag size={66} strokeWidth={1}/></div>}
            <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold text-[#0038A8]">عناية يومية</span>
          </button>
          <div className="p-4 md:p-5"><div className="flex items-center gap-1 text-amber-500"><Star size={12} fill="currentColor"/><Star size={12} fill="currentColor"/><Star size={12} fill="currentColor"/><Star size={12} fill="currentColor"/><Star size={12} fill="currentColor"/><span className="mr-1 text-[10px] text-slate-400">اختيار Prestava</span></div>
            <h3 className="mt-2 line-clamp-1 text-sm font-extrabold text-slate-800 md:text-base">{p.title}</h3><p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">{p.description}</p>
            <div className="mt-4 flex items-center justify-between gap-2"><span className="font-extrabold text-[#0038A8]">{money(p.priceJod)}</span><button onClick={()=>addToCart(p)} data-testid={`button-buy-${p.id}`} className="btn-primary flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold"><ShoppingCart size={15}/> أضف للسلة</button></div>
          </div>
        </article>)}
      </div>}
    </section>
    <section id="why" className="bg-[#eef5ff] py-16 md:py-20"><div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-[.9fr_1.1fr] md:items-center md:px-10">
      <div className="relative"><div className="absolute -right-4 -top-4 h-20 w-20 rounded-full border border-blue-200"/><div className="rounded-[30px] bg-[#0038A8] p-8 text-white md:p-12"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><BadgeCheck/></div><div className="display-ar mt-6 text-3xl font-bold leading-relaxed">اختيار أبسط.<br/>ابتسامة أصفى.</div><p className="mt-3 leading-7 text-blue-100">طلب مباشر وواضح، دون خطوات معقدة أو دفع إلكتروني مسبق.</p></div></div>
      <div><div className="section-kicker">تجربة تسوّق محلية</div><h2 className="display-ar mt-3 text-3xl font-bold leading-relaxed text-slate-900">Prestava أقرب لروتينك اليومي</h2><p className="mt-4 max-w-xl leading-8 text-slate-600">نؤمن أن العناية بصحة الفم تبدأ باختيارات سهلة. اختر المنتج، اترك بيانات التوصيل، ونحن نتولى الباقي بكل وضوح واهتمام.</p><div className="mt-7 grid gap-4 sm:grid-cols-2">{[['01','اطلب بثوانٍ','اختر احتياجك وأكمل بياناتك بسهولة.'],['02','اختر طريقة الدفع','نقداً عند الاستلام أو كليك.'],['03','نؤكد طلبك','نتواصل معك لتأكيد التفاصيل.'],['04','ابتسامتك تصلك','توصيل محلي لعنوانك في الأردن.']].map(([n,t,d])=><div key={n} className="flex gap-3"><span className="font-mono text-sm font-bold text-[#16a7b8]">{n}</span><div><h3 className="font-bold text-slate-800">{t}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{d}</p></div></div>)}</div></div>
    </div></section>
    <section id="delivery" className="mx-auto max-w-7xl px-5 py-16 md:px-10"><div className="grid items-center gap-8 rounded-[28px] border border-blue-100 bg-white p-6 md:grid-cols-[1fr_auto] md:p-10">
      <div><div className="section-kicker">دفع وتوصيل بكل وضوح</div><h2 className="display-ar mt-2 text-2xl font-bold text-slate-900 md:text-3xl">خيارات تناسبك، بدون تعقيد</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">ادفع نقداً عند استلام طلبك، أو استخدم كليك وأرفق إيصال التحويل. لا حاجة لبطاقة أو دفع مسبق عبر الموقع.</p></div>
      <div className="flex gap-3"><div className="rounded-2xl bg-blue-50 p-4 text-center"><Wallet className="mx-auto text-[#0038A8]"/><div className="mt-2 text-xs font-bold">نقداً</div></div><div className="rounded-2xl bg-cyan-50 p-4 text-center"><CreditCard className="mx-auto text-cyan-700"/><div className="mt-2 text-xs font-bold">كليك</div></div></div>
    </div></section>
    <footer className="bg-[#08265f] px-5 py-10 text-blue-100"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-center"><Brand compact/><div className="text-xs leading-6 text-blue-200">عناية بالفم أقرب إليك — الأردن<br/>جميع الحقوق محفوظة © Prestava</div><a href="/admin" className="text-xs text-blue-200 hover:text-white">إدارة المتجر</a></div></footer>
    {cartOpen&&<div className="fixed inset-0 z-[65] bg-slate-950/45" onClick={()=>setCartOpen(false)}><aside role="dialog" aria-modal="true" aria-label="سلة التسوق" dir="rtl" className="cart-drawer-panel absolute left-0 top-0 flex h-[100dvh] w-full max-w-md flex-col bg-white shadow-2xl" onClick={e=>e.stopPropagation()}>
      <div className="flex items-center justify-between border-b border-slate-100 p-5"><div><div className="section-kicker">Prestava</div><h2 className="mt-1 text-xl font-extrabold">سلة التسوق <span className="text-sm text-slate-400">({cartCount})</span></h2></div><button onClick={()=>setCartOpen(false)} aria-label="إغلاق السلة" className="rounded-full bg-slate-100 p-2"><X size={19}/></button></div>
      {isLoading?<div className="space-y-3 p-5"><div className="skeleton h-20 rounded-xl"/><div className="skeleton h-20 rounded-xl"/></div>:cartItems.length===0?<div className="grid flex-1 place-items-center p-8 text-center"><div><ShoppingBag size={38} className="mx-auto text-blue-200"/><h3 className="mt-4 font-bold">سلتك فارغة</h3><p className="mt-2 text-sm text-slate-500">أضف المنتجات التي تريدها للمتابعة.</p><button onClick={()=>setCartOpen(false)} className="btn-primary mt-5 rounded-xl px-5 py-3 text-sm font-bold">متابعة التسوق</button></div></div>:<>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">{cartItems.map(({product,quantity})=><article key={product.id} className="flex gap-3 rounded-2xl border border-slate-100 p-3"><div className="product-img grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl">{product.imageUrl?<img src={product.imageUrl} alt={product.title} className="h-full w-full object-contain"/>:<ShoppingBag className="text-blue-200"/>}</div><div className="min-w-0 flex-1"><div className="truncate text-sm font-extrabold">{product.title}</div><div className="mt-1 text-xs font-bold text-[#0038A8]">{money(product.priceJod)}</div><div className="mt-3 flex items-center gap-2"><button aria-label="تقليل الكمية" onClick={()=>updateCart(product.id,-1)} className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 font-bold">−</button><span className="w-5 text-center text-xs font-bold">{quantity}</span><button aria-label="زيادة الكمية" onClick={()=>updateCart(product.id,1)} className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 font-bold">+</button><button onClick={()=>setCart(current=>current.filter(line=>line.productId!==product.id))} className="mr-auto flex items-center gap-1 text-[11px] font-bold text-rose-600"><Trash2 size={14}/> إزالة</button></div></div></article>)}</div>
        <div className="border-t border-slate-100 p-5"><div className="mb-4 flex justify-between"><span className="text-sm text-slate-500">الإجمالي</span><strong className="text-lg text-[#0038A8]">{money(cartTotal)}</strong></div><button data-testid="button-cart-checkout" onClick={()=>{setCartOpen(false);setCartCheckout(true);setSelected(null)}} className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-extrabold">متابعة لإتمام الطلب <ArrowLeft size={17}/></button></div>
      </>}
    </aside></div>}
    {(selected||cartCheckout)&&<Checkout items={cartCheckout?cartItems:[{product:selected!,quantity:1}]} settings={settings} onClose={()=>{setSelected(null);setCartCheckout(false)}} onSuccess={o=>{setOrder(o);setSelected(null);if(cartCheckout)setCart([]);setCartCheckout(false)}}/>}
    {order&&<SuccessModal order={order} onClose={()=>setOrder(null)}/>}
    {settingsError&&<div className="fixed bottom-4 left-4 z-40"><button onClick={()=>refetchSettings()} className="rounded-xl bg-white px-4 py-3 text-xs font-bold shadow-lg">إعادة تحميل إعدادات الدفع</button></div>}
  </main>;
}

function Checkout({items,settings,onClose,onSuccess}:{items:CheckoutLine[];settings?:StorefrontSettings;onClose:()=>void;onSuccess:(o:OrderConfirmation)=>void}) {
  const [method,setMethod]=useState<'cod'|'cliq'>('cod');
  const [quantities,setQuantities]=useState(items.map(item=>item.quantity));
  const [sender,setSender]=useState('');
  const [receipt,setReceipt]=useState<File|null>(null);
  const [receiptPath,setReceiptPath]=useState('');
  const [uploading,setUploading]=useState(false);
  const [formError,setFormError]=useState('');
  const createOrder=useCreateOrder();
  const requestReceipt=useRequestReceiptUploadUrl();
  const lines=items.map((item,index)=>({...item,quantity:quantities[index]??item.quantity}));
  const total=lines.reduce((sum,line)=>sum+line.product.priceJod*line.quantity,0);
  async function submit(e:FormEvent){
    e.preventDefault();
    setFormError('');
    const form=e.currentTarget as HTMLFormElement;
    const fd=new FormData(form);
    const whatsappWindow=settings?.whatsappPhone?.trim()?window.open('about:blank','_blank'):null;
    try {
      const res=await createOrder.mutateAsync({data:{
        productId:lines[0].product.id,
        quantity:lines[0].quantity,
        items:lines.map(line=>({productId:line.product.id,quantity:line.quantity})),
        customerName:String(fd.get('customerName')||''),
        customerPhone:String(fd.get('customerPhone')||''),
        deliveryAddress:String(fd.get('deliveryAddress')||''),
        paymentMethod:method,
        senderAlias:method==='cliq'?sender.trim()||null:null,
        receiptPath:method==='cliq'?receiptPath||null:null,
      }});
      if(whatsappWindow&&!whatsappWindow.closed)whatsappWindow.location.href=orderWhatsAppUrl(res);
      onSuccess(res);
    } catch {
      whatsappWindow?.close();
      setFormError('لم نتمكن من تسجيل الطلب. يرجى مراجعة البيانات والمحاولة مجدداً.');
    }
  }
  async function uploadReceipt(file?:File){
    if(!file)return;
    setUploading(true);
    setFormError('');
    try{
      const uploadFile=file.type==='application/pdf'?file:await compressStoreImage(file);
      if(uploadFile.size>5*1024*1024)throw new Error('الملف أكبر من 5 ميغابايت');
      const contentType=uploadFile.type as 'image/jpeg'|'image/png'|'image/webp'|'application/pdf';
      if(!['image/jpeg','image/png','image/webp','application/pdf'].includes(uploadFile.type))throw new Error('صيغة الملف غير مدعومة');
      const signed=await requestReceipt.mutateAsync({data:{name:uploadFile.name,size:uploadFile.size,contentType,purpose:'receipt'}});
      const response=await fetch(signed.uploadURL,{method:'PUT',headers:{'Content-Type':uploadFile.type},body:uploadFile});
      if(!response.ok)throw new Error('تعذر رفع الإيصال');
      setReceipt(uploadFile);
      setReceiptPath(signed.objectPath);
    }catch{
      setReceipt(null);
      setReceiptPath('');
      setFormError('تعذر رفع الإيصال. استخدم صورة أو PDF حتى 5 ميغابايت.');
    }finally{setUploading(false)}
  }
  return <div className="modal-backdrop" onClick={onClose}><section role="dialog" aria-modal="true" aria-label="إتمام الطلب" className="modal-panel p-5 md:p-7" onClick={e=>e.stopPropagation()} dir="rtl">
    <div className="mb-5 flex items-start justify-between"><div><div className="section-kicker">طلب سريع</div><h2 className="display-ar mt-1 text-2xl font-bold">أكمل طلبك</h2></div><button data-testid="button-close-checkout" onClick={onClose} className="rounded-full bg-slate-100 p-2"><X size={19}/></button></div>
    <div className="mb-5 max-h-48 space-y-2 overflow-y-auto">{lines.map(({product,quantity},index)=><div key={product.id} className="flex items-center gap-3 rounded-2xl bg-blue-50 p-3"><div className="product-img grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl">{product.imageUrl?<img src={product.imageUrl} className="h-full w-full object-contain" alt={product.title}/>:<ShoppingBag className="text-blue-300"/>}</div><div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{product.title}</div><div className="mt-1 text-xs text-[#0038A8]">{money(product.priceJod)}</div></div><div className="flex items-center gap-2"><button data-testid={`button-quantity-decrease-${product.id}`} type="button" onClick={()=>setQuantities(current=>current.map((value,i)=>i===index?Math.max(1,value-1):value))} className="h-8 w-8 rounded-lg bg-white font-bold">−</button><span className="w-5 text-center font-bold">{quantity}</span><button data-testid={`button-quantity-increase-${product.id}`} type="button" onClick={()=>setQuantities(current=>current.map((value,i)=>i===index?Math.min(99,value+1):value))} className="h-8 w-8 rounded-lg bg-white font-bold">+</button></div></div>)}</div>
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-slate-600">الاسم الكامل<input required name="customerName" minLength={2} maxLength={120} data-testid="input-customer-name" className="input-field mt-2" placeholder="الاسم كما تحب أن نناديك"/></label><label className="text-xs font-bold text-slate-600">رقم الهاتف<input required name="customerPhone" minLength={7} maxLength={32} type="tel" data-testid="input-customer-phone" className="input-field mt-2" dir="ltr" placeholder="07XXXXXXXX"/></label></div>
      <label className="block text-xs font-bold text-slate-600">عنوان التوصيل<textarea required name="deliveryAddress" minLength={5} maxLength={1000} data-testid="input-delivery-address" className="input-field mt-2 min-h-[80px] resize-y" placeholder="المدينة، الحي، الشارع، أقرب معلم"/></label>
      <fieldset><legend className="mb-2 text-xs font-bold text-slate-600">طريقة الدفع</legend><div className="grid grid-cols-2 gap-3">
        {[{id:'cod' as const,title:'نقداً عند الاستلام',sub:'ادفع عند وصول طلبك',Icon:Wallet},{id:'cliq' as const,title:'كليك',sub:'تحويل اختياري',Icon:CreditCard}].map(({id,title,sub,Icon})=><button key={id} type="button" data-testid={`button-payment-${id}`} onClick={()=>setMethod(id)} className={`rounded-2xl border p-3 text-right ${method===id?'border-[#0038A8] bg-blue-50 ring-1 ring-[#0038A8]':'border-slate-200 bg-white'}`}><div className="flex items-center gap-2"><Icon size={18} className="text-[#0038A8]"/><span className="text-xs font-extrabold">{title}</span></div><div className="mt-2 text-[10px] text-slate-500">{sub}</div></button>)}
      </div></fieldset>
      {method==='cliq'&&<div className="space-y-3 rounded-2xl border border-cyan-100 bg-cyan-50/60 p-4"><div className="text-sm font-extrabold text-slate-800">حوّل قيمة الطلب عبر كليك</div><CopyField label="اسم كليك" value={settings?.cliqAlias||''}/><CopyField label="اسم صاحب الحساب" value={settings?.cliqAccountName||''}/><CopyField label="رقم الهاتف" value={settings?.cliqPhone||''}/><label className="block text-xs font-bold text-slate-600">اسم المرسل أو مرجع التحويل <span className="font-normal text-slate-400">(اختياري)</span><input value={sender} onChange={e=>setSender(e.target.value)} maxLength={120} data-testid="input-sender-alias" className="input-field mt-2" placeholder="الاسم الظاهر أو رقم المرجع"/></label>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-cyan-300 bg-white p-3 text-sm"><span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-50 text-cyan-700"><Upload size={19}/></span><span className="min-w-0 flex-1"><span className="block font-bold">{uploading?'جارٍ رفع الإيصال…':receipt?receipt.name:'إرفاق إيصال التحويل (اختياري)'}</span><span className="text-[10px] text-slate-500">صورة أو PDF، حتى 5 ميغابايت</span></span>{uploading?<LoaderCircle className="animate-spin" size={18}/>:<FileImage size={18} className="text-cyan-700"/>}<input data-testid="input-receipt" type="file" accept="image/*,application/pdf" className="sr-only" onChange={e=>uploadReceipt(e.target.files?.[0])}/></label>
      </div>}
      {formError&&<p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700" role="alert">{formError}</p>}
      <div className="flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-sm text-slate-500">الإجمالي</span><strong className="text-xl text-[#0038A8]">{money(total)}</strong></div>
      <button data-testid="button-submit-order" disabled={createOrder.isPending||uploading} className="btn-primary flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-extrabold disabled:opacity-60">{createOrder.isPending?<LoaderCircle className="animate-spin"/>:<>تأكيد الطلب <ArrowLeft size={17}/></>}</button>
      <p className="text-center text-[10px] text-slate-400">لن يتم تحصيل أي مبلغ إلكترونياً عبر هذا الموقع.</p>
    </form>
  </section></div>;
}
function SuccessModal({order,onClose}:{order:OrderConfirmation;onClose:()=>void}) {
  const phone=(order.whatsappPhone||'').replace(/[^\d]/g,'');
  return <div className="modal-backdrop" onClick={onClose}><section className="modal-panel max-w-md p-7 text-center" onClick={e=>e.stopPropagation()} dir="rtl">
    <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check size={38}/></div><div className="section-kicker mt-5">تم تسجيل طلبك</div><h2 className="display-ar mt-2 text-2xl font-bold">شكراً لثقتك بـ Prestava</h2><p className="mt-3 text-sm leading-7 text-slate-500">رقم طلبك <strong className="text-[#0038A8]">#{order.id}</strong>. سنتواصل معك قريباً لتأكيد التفاصيل.</p><div className="my-5 space-y-2 rounded-2xl bg-blue-50 p-4 text-right">{order.items.map(item=><div key={item.productId} className="flex justify-between gap-3 text-sm"><span className="font-bold">{item.productTitle} × {item.quantity}</span><strong className="shrink-0 text-[#0038A8]">{money(item.totalJod)}</strong></div>)}<div className="flex justify-between border-t border-blue-100 pt-2 text-sm"><span>الإجمالي</span><strong className="text-[#0038A8]">{money(order.totalJod)}</strong></div></div>
    <a data-testid="link-whatsapp-confirmation" href={orderWhatsAppUrl(order)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-[#128c7e] py-3.5 font-bold text-white">إرسال تفاصيل الطلب عبر واتساب <ArrowLeft size={17}/></a><p className="mt-2 text-[10px] text-slate-400">إذا لم يفتح واتساب تلقائياً، استخدم الزر لإرسال التفاصيل.</p><button data-testid="button-close-success" onClick={onClose} className="mt-3 w-full rounded-xl border border-slate-200 py-3 text-sm font-bold">العودة للمتجر</button>
  </section></div>;
}

function OrderTrackingPage() {
  const [lookup,setLookup]=useState('');
  const [submitted,setSubmitted]=useState('');
  const tracking=useTrackOrders({lookup:submitted},{query:{
    enabled:Boolean(submitted),
    staleTime:0,
    refetchInterval:15_000,
    refetchOnWindowFocus:true,
  }});
  function searchOrders(e:FormEvent){e.preventDefault();setSubmitted(lookup.trim())}
  return <main className="min-h-[100dvh] bg-[#f7faff] px-4 py-8 md:px-8" dir="rtl">
    <header className="mx-auto flex max-w-4xl items-center justify-between"><a href="/" className="no-underline"><Brand/></a><a href="/" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0038A8]">العودة للمتجر</a></header>
    <section className="mx-auto mt-10 max-w-3xl">
      <div className="rounded-[28px] bg-[#0038A8] p-7 text-white md:p-10"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><PackageCheck/></div><div className="section-kicker mt-5 !text-cyan-200">Prestava</div><h1 className="display-ar mt-2 text-3xl font-bold">تتبع طلبك</h1><p className="mt-3 text-sm leading-7 text-blue-100">أدخل رقم الطلب أو رقم الهاتف الذي استخدمته عند الشراء لمعرفة آخر تحديث.</p>
        <form onSubmit={searchOrders} className="mt-6 flex flex-col gap-2 sm:flex-row"><input required minLength={3} maxLength={120} value={lookup} onChange={e=>setLookup(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white px-4 py-3 text-sm text-slate-800 outline-none" placeholder="رقم الطلب مثل #123 أو رقم الهاتف"/><button disabled={tracking.isFetching} className="flex items-center justify-center gap-2 rounded-xl bg-[#16a7b8] px-5 py-3 text-sm font-extrabold text-white disabled:opacity-60">{tracking.isFetching?<LoaderCircle className="animate-spin" size={17}/>:<Search size={17}/>} تتبع الطلب</button></form>
      </div>
      <div className="mt-6 space-y-4">
        {tracking.isError&&<Alert onRetry={()=>tracking.refetch()}>تعذر البحث عن الطلب. تحقق من الرقم وحاول مجدداً.</Alert>}
        {tracking.isSuccess&&tracking.data.length===0&&<div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm font-semibold text-amber-800">لم نعثر على طلب مطابق. تحقق من رقم الطلب أو الهاتف.</div>}
        {tracking.data?.map((order:OrderTracking)=><TrackingCard key={order.id} order={order}/>)}
      </div>
      <p className="mt-6 text-center text-xs text-slate-400">تتحدث حالة الطلب تلقائياً عند توفر تحديث جديد.</p>
    </section>
  </main>;
}

function TrackingCard({order}:{order:OrderTracking}) {
  const currentIndex=STATUSES.indexOf(order.status);
  return <article className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5"><div><div className="text-xs text-slate-400">رقم الطلب</div><h2 className="mt-1 text-lg font-extrabold text-[#0038A8]">#{order.id}</h2></div><span className={`status-pill ${statusClass(order.status)}`}>{order.status}</span></div>
    <div className="p-5">
      <div className="mb-6 grid grid-cols-4 gap-1">{STATUSES.map((status,index)=><div key={status} className="text-center"><div className={`mx-auto mb-2 grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${index<=currentIndex?'bg-[#0038A8] text-white':'bg-slate-100 text-slate-400'}`}>{index<currentIndex?<Check size={15}/>:index+1}</div><div className={`text-[10px] leading-4 ${index<=currentIndex?'font-bold text-[#0038A8]':'text-slate-400'}`}>{status}</div></div>)}</div>
      <div className="space-y-2">{order.items.map(item=><div key={item.productId} className="flex justify-between gap-4 rounded-xl bg-slate-50 px-3 py-2.5 text-sm"><span>{item.productTitle} × {item.quantity}</span><strong className="shrink-0 text-[#0038A8]">{money(item.totalJod)}</strong></div>)}</div>
      <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-2"><div><span className="text-slate-400">الاسم</span><div className="mt-1 font-bold">{order.customerName}</div></div><div><span className="text-slate-400">طريقة الدفع</span><div className="mt-1 font-bold">{order.paymentMethod==='cliq'?'كليك':'نقداً عند الاستلام'}</div></div><div><span className="text-slate-400">عنوان التوصيل</span><div className="mt-1 font-bold leading-6">{order.deliveryAddress}</div></div><div><span className="text-slate-400">تاريخ الطلب</span><div className="mt-1 font-bold">{new Date(order.createdAt).toLocaleString('ar-JO')}</div></div></div>
      <div className="mt-4 flex justify-between border-t border-slate-100 pt-4"><span className="text-sm text-slate-500">الإجمالي</span><strong className="text-lg text-[#0038A8]">{money(order.totalJod)}</strong></div>
    </div>
  </article>;
}

function Admin() {
  const qc=useQueryClient(); const [password,setPassword]=useState(''); const [tab,setTab]=useState<'orders'|'products'|'settings'>('orders');
  const session=useGetAdminSession(); const login=useAdminLogin({mutation:{onSuccess:()=>qc.invalidateQueries({queryKey:getGetAdminSessionQueryKey()})}});
  const logout=useAdminLogout({mutation:{onSuccess:()=>{qc.clear();qc.invalidateQueries({queryKey:getGetAdminSessionQueryKey()})}}});
  async function signIn(e:FormEvent){e.preventDefault();login.mutate({data:{password}})}
  if(session.isLoading)return <div className="min-h-[100dvh] bg-[#f4f7fc] p-6" dir="rtl"><div className="skeleton mx-auto mt-20 h-72 max-w-md rounded-3xl"/></div>;
  if(session.isError)return <div className="mx-auto max-w-xl p-6 pt-20" dir="rtl"><Alert onRetry={()=>session.refetch()}>تعذر التحقق من جلسة الإدارة.</Alert></div>;
  if(!session.data?.authenticated)return <main dir="rtl" className="grid min-h-[100dvh] place-items-center bg-[#f2f6fc] px-4 py-10"><div className="grid w-full max-w-4xl overflow-hidden rounded-[28px] bg-white shadow-xl shadow-blue-900/10 md:grid-cols-2">
    <div className="flex flex-col justify-between bg-[#0038A8] p-8 text-white md:p-10"><Brand/><div className="my-12"><div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><LockKeyhole/></div><h1 className="display-ar text-3xl font-bold leading-relaxed">إدارة Prestava</h1><p className="mt-3 text-sm leading-7 text-blue-100">لوحة خاصة لمتابعة الطلبات، تنظيم المنتجات، وتحديث إعدادات متجرك.</p></div><div className="text-xs text-blue-200">دخول مخصص لمالك المتجر</div></div>
    <form onSubmit={signIn} className="flex flex-col justify-center p-8 md:p-10"><div className="section-kicker">منطقة آمنة</div><h2 className="mt-2 text-2xl font-extrabold">تسجيل الدخول</h2><p className="mt-2 text-sm text-slate-500">أدخل كلمة مرور الإدارة للمتابعة.</p><label className="mt-8 text-xs font-bold text-slate-600">كلمة المرور<input data-testid="input-admin-password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} className="input-field mt-2" placeholder="كلمة مرور الإدارة"/></label>{login.isError&&<div className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">تعذر تسجيل الدخول. تحقق من كلمة المرور ثم حاول مجدداً.</div>}<button data-testid="button-admin-login" disabled={login.isPending} className="btn-primary mt-5 flex items-center justify-center gap-2 rounded-xl py-3.5 font-bold">{login.isPending?<LoaderCircle className="animate-spin"/>:'دخول إلى لوحة المتجر'} <ArrowLeft size={17}/></button><a href="/" className="mt-5 text-center text-xs font-bold text-slate-400 hover:text-[#0038A8]">العودة إلى المتجر</a></form>
  </div></main>;
  return <div className="admin-layout" dir="rtl"><header className="flex items-center justify-between bg-white px-4 py-3 shadow-sm md:px-8"><a href="/" className="no-underline"><Brand compact/></a><div className="flex items-center gap-3"><span className="hidden text-xs text-slate-500 sm:inline">مساحة إدارة آمنة</span><button data-testid="button-admin-logout" onClick={()=>logout.mutate()} disabled={logout.isPending} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600"><LogOut size={15}/> خروج</button></div></header>
    <div className="mx-auto max-w-[1500px] md:flex"><nav className="admin-nav md:sticky md:top-0 md:h-[calc(100dvh-68px)] md:w-60 md:shrink-0 md:self-start md:p-5"><div className="hidden px-3 pb-5 pt-4 text-[10px] font-bold tracking-[.16em] text-blue-300 md:block">إدارة المتجر</div>{[{id:'orders' as const,label:'الطلبات',Icon:Clipboard},{id:'products' as const,label:'المنتجات',Icon:Boxes},{id:'settings' as const,label:'إعدادات المتجر',Icon:Settings}].map(({id,label,Icon})=><button key={id} data-testid={`button-tab-${id}`} onClick={()=>setTab(id)} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold ${tab===id?'active':'text-blue-100 hover:bg-white/10'}`}><Icon size={17}/>{label}</button>)}<div className="hidden px-3 pt-8 text-[10px] leading-6 text-blue-300 md:block">Prestava<br/>إدارة بسيطة، خدمة أقرب.</div></nav>
      <div className="admin-content flex-1 p-4 md:p-8">{tab==='orders'?<OrdersDashboard/>:tab==='products'?<ProductsAdmin/>:<SettingsAdmin/>}</div>
    </div>
  </div>;
}

function OrdersDashboard() {
  const qc=useQueryClient();const ov=useGetAdminOverview();const orders=useListAdminOrders();const update=useUpdateOrderStatus();
  const [receiptOrder,setReceiptOrder]=useState<number|null>(null);const [filter,setFilter]=useState('الكل');const [search,setSearch]=useState('');
  const filtered=useMemo(()=> (orders.data||[]).filter(o=>(filter==='الكل'||o.status===filter)&&`${o.customerName} ${o.customerPhone} ${o.items.map(item=>item.productTitle).join(' ')} ${o.id}`.toLowerCase().includes(search.toLowerCase())),[orders.data,filter,search]);
  const metrics=[{label:'كل الطلبات',value:ov.data?.totalOrders??0,Icon:Clipboard,color:'bg-blue-50 text-blue-700'},{label:'كليك قيد المراجعة',value:ov.data?.awaitingCliq??0,Icon:Clock3,color:'bg-amber-50 text-amber-700'},{label:'قيد التجهيز',value:ov.data?.preparing??0,Icon:PackageCheck,color:'bg-cyan-50 text-cyan-700'},{label:'تم التوصيل',value:ov.data?.delivered??0,Icon:BadgeCheck,color:'bg-emerald-50 text-emerald-700'},{label:'إجمالي المبيعات',value:money(ov.data?.totalRevenueJod??0),Icon:ChartNoAxesCombined,color:'bg-indigo-50 text-indigo-700'}];
  async function changeStatus(id:number,status:Status){try{await update.mutateAsync({orderId:id,data:{status}});await Promise.all([qc.invalidateQueries({queryKey:getListAdminOrdersQueryKey()}),qc.invalidateQueries({queryKey:getGetAdminOverviewQueryKey()}),qc.invalidateQueries({queryKey:getGetAdminOrderQueryKey(id)})])}catch{}}
  return <div><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><div className="section-kicker">نظرة عامة</div><h1 className="display-ar mt-1 text-3xl font-bold">الطلبات</h1><p className="mt-2 text-sm text-slate-500">تابع الطلبات وحالة تجهيزها في مكان واحد.</p></div><button data-testid="button-refresh-orders" onClick={()=>{ov.refetch();orders.refetch()}} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600"><RefreshCw size={15}/> تحديث البيانات</button></div>
    {ov.isError&&<div className="mb-4"><Alert onRetry={()=>ov.refetch()}>تعذر تحميل ملخص الطلبات.</Alert></div>}
    <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">{metrics.map(({label,value,Icon,color})=><div key={label} className="rounded-2xl border border-slate-100 bg-white p-4 md:p-5"><div className="flex items-center justify-between"><span className="text-xs text-slate-500">{label}</span><span className={`grid h-9 w-9 place-items-center rounded-xl ${color}`}><Icon size={17}/></span></div><div className="mt-4 text-xl font-extrabold text-slate-800 md:text-2xl">{ov.isLoading?<span className="skeleton inline-block h-7 w-20 rounded"/>:value}</div></div>)}</div>
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white"><div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:px-5"><div><h2 className="font-extrabold">سجل الطلبات</h2><p className="mt-1 text-[11px] text-slate-400">{filtered.length} طلب</p></div><div className="flex flex-col gap-2 sm:flex-row"><label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2"><Search size={15} className="text-slate-400"/><input data-testid="input-order-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث بالاسم أو الهاتف" className="min-w-0 text-xs outline-none"/></label><select data-testid="select-order-filter" value={filter} onChange={e=>setFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs">{['الكل',...STATUSES].map(s=><option key={s}>{s}</option>)}</select></div></div>
      {orders.isLoading?<div className="space-y-3 p-5">{[1,2,3].map(n=><div key={n} className="skeleton h-16 rounded-xl"/>)}</div>:orders.isError?<div className="p-5"><Alert onRetry={()=>orders.refetch()}>تعذر تحميل الطلبات.</Alert></div>:filtered.length===0?<div className="px-6 py-16 text-center"><PackageCheck className="mx-auto text-blue-200" size={36}/><div className="mt-3 font-bold">لا توجد طلبات هنا بعد</div><div className="mt-2 text-xs text-slate-400">ستظهر الطلبات الجديدة في هذا المكان.</div></div>:
      <div className="divide-y divide-slate-100">{filtered.map(o=><OrderRow key={o.id} order={o} busy={update.isPending} onStatus={s=>changeStatus(o.id,s)} onReceipt={()=>setReceiptOrder(o.id)}/>)}</div>}
    </section>
    {receiptOrder!==null&&<ReceiptModal orderId={receiptOrder} order={orders.data?.find(o=>o.id===receiptOrder)} onClose={()=>setReceiptOrder(null)}/>}
  </div>;
}
function OrderRow({order:o,busy,onStatus,onReceipt}:{order:AdminOrder;busy:boolean;onStatus:(s:Status)=>void;onReceipt:()=>void}) {
  const [show,setShow]=useState(false);
  return <article className="px-4 py-4 md:px-5" data-testid={`row-order-${o.id}`}><div className="flex flex-wrap items-center gap-3">
    <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-blue-50">{o.productImageUrl?<img src={o.productImageUrl} alt="" className="h-full w-full object-contain"/>:<ShoppingBag size={20} className="text-blue-300"/>}</div>
    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><strong className="text-sm">{o.customerName}</strong><span className="text-[10px] text-slate-400">#{o.id}</span><span className={`status-pill ${statusClass(o.status)}`}>{o.status}</span></div><div className="mt-1 truncate text-xs text-slate-500">{o.items.map(item=>`${item.productTitle} × ${item.quantity}`).join('، ')} <span className="mx-1">·</span>{o.customerPhone}</div></div>
    <div className="min-w-[100px] text-left"><div className="font-extrabold text-[#0038A8]">{money(o.totalJod)}</div><div className="mt-1 text-[10px] text-slate-400">{o.paymentMethod==='cliq'?'كليك':'نقداً عند الاستلام'}</div></div>
    <button data-testid={`button-order-expand-${o.id}`} onClick={()=>setShow(!show)} className="rounded-lg border border-slate-200 p-2 text-slate-500" aria-label="تفاصيل الطلب"><ChevronDown size={17} className={show?'rotate-180':''}/></button>
  </div>
  {show&&<div className="mt-4 rounded-2xl bg-slate-50 p-4"><div className="mb-4 space-y-2">{o.items.map(item=><div key={item.productId} className="flex justify-between gap-3 rounded-xl bg-white px-3 py-2 text-xs"><span>{item.productTitle} × {item.quantity}</span><strong className="text-[#0038A8]">{money(item.totalJod)}</strong></div>)}</div><div className="grid gap-3 text-xs sm:grid-cols-2"><div><span className="text-slate-400">العنوان</span><div className="mt-1 font-semibold leading-6">{o.deliveryAddress}</div></div><div><span className="text-slate-400">تاريخ الطلب</span><div className="mt-1 font-semibold">{new Date(o.createdAt).toLocaleString('ar-JO')}</div></div>{o.paymentMethod==='cliq'&&<><div><span className="text-slate-400">اسم مرسل كليك أو المرجع</span><div className="mt-1 font-semibold">{o.senderAlias||'—'}</div></div><div><span className="text-slate-400">إيصال التحويل</span><div className="mt-1">{o.hasReceipt?<button data-testid={`button-view-receipt-${o.id}`} onClick={onReceipt} className="flex items-center gap-1 font-bold text-[#0038A8]"><Eye size={14}/> معاينة الإيصال</button>:'لم يرفق إيصال'}</div></div></>}</div>
    <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-slate-500">تحديث الحالة:</span>{STATUSES.map(s=><button key={s} data-testid={`button-status-${o.id}-${STATUSES.indexOf(s)}`} disabled={busy||s===o.status} onClick={()=>onStatus(s)} className={`rounded-lg px-3 py-2 text-[10px] font-bold ${s===o.status?'bg-[#0038A8] text-white':'border border-slate-200 bg-white text-slate-600 hover:border-blue-300'}`}>{s}</button>)}</div>
  </div>}
  </article>;
}
function ReceiptModal({orderId,order,onClose}:{orderId:number;order?:AdminOrder;onClose:()=>void}) {
  const {data,isLoading,isError,refetch}=useGetAdminOrderReceipt(orderId,{query:{enabled:true,queryKey:getGetAdminOrderReceiptQueryKey(orderId)}});
  const url=useMemo(()=>data?URL.createObjectURL(data):'', [data]);
  useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);
  return <div className="modal-backdrop" onClick={onClose}><section className="modal-panel max-w-2xl p-5 md:p-7" onClick={e=>e.stopPropagation()} dir="rtl"><div className="flex items-start justify-between"><div><div className="section-kicker">إيصال كليك</div><h2 className="mt-1 text-xl font-extrabold">طلب #{orderId}</h2><p className="mt-1 text-xs text-slate-500">{order?.senderAlias||''}</p></div><button data-testid="button-close-receipt" onClick={onClose} className="rounded-full bg-slate-100 p-2"><X size={18}/></button></div>
    <div className="mt-5 min-h-72 rounded-2xl bg-slate-50 p-3 text-center">{isLoading?<div className="skeleton h-72 rounded-xl"/>:isError?<div className="pt-20"><Alert onRetry={()=>refetch()}>تعذر تحميل الإيصال المحمي.</Alert></div>:data?.type==='application/pdf'?<iframe title="إيصال التحويل" src={url} className="h-[65vh] w-full rounded-xl"/>:<img src={url} alt="إيصال تحويل كليك" className="mx-auto max-h-[65vh] max-w-full rounded-xl object-contain"/>}</div>
  </section></div>;
}

function ProductsAdmin() {
  const qc=useQueryClient();const products=useListAdminProducts();const create=useCreateProduct();const update=useUpdateProduct();const remove=useDeleteProduct();const requestUpload=useRequestAdminUploadUrl();
  const [editing,setEditing]=useState<Product|null>(null);const [adding,setAdding]=useState(false);const [deleteTarget,setDeleteTarget]=useState<Product|null>(null);const [busy,setBusy]=useState(false);
  async function save(e:FormEvent){e.preventDefault();const form=e.currentTarget as HTMLFormElement;const fd=new FormData(form);const body:ProductInput={title:String(fd.get('title')),description:String(fd.get('description')||''),priceJod:Number(fd.get('priceJod')),imageUrl:String(fd.get('imageUrl')||'')||null,isActive:fd.get('isActive')==='on'};
    try{if(editing)await update.mutateAsync({productId:editing.id,data:body as ProductUpdate});else await create.mutateAsync({data:body});setAdding(false);setEditing(null);await Promise.all([qc.invalidateQueries({queryKey:getListAdminProductsQueryKey()}),qc.invalidateQueries({queryKey:getListProductsQueryKey()})])}catch{}}
  async function deleteProduct(){if(!deleteTarget)return;try{await remove.mutateAsync({productId:deleteTarget.id});setDeleteTarget(null);await Promise.all([qc.invalidateQueries({queryKey:getListAdminProductsQueryKey()}),qc.invalidateQueries({queryKey:getListProductsQueryKey()})])}catch{}}
  async function upload(file?:File){if(!file)return;setBusy(true);try{const compressed=await compressStoreImage(file);const type=compressed.type as 'image/jpeg';const signed=await requestUpload.mutateAsync({data:{name:compressed.name,size:compressed.size,contentType:type,purpose:'product'}});const r=await fetch(signed.uploadURL,{method:'PUT',headers:{'Content-Type':compressed.type},body:compressed});if(!r.ok)throw new Error();const field=document.querySelector<HTMLInputElement>('#product-image-url');if(field){field.value=`/api/storage${signed.objectPath}`;field.dispatchEvent(new Event('input',{bubbles:true}))}}catch{window.alert('تعذر رفع الصورة أو تحويلها. جرّب صورة أخرى من مكتبة الصور.')}finally{setBusy(false)}}
  return <div><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><div className="section-kicker">كتالوج المتجر</div><h1 className="display-ar mt-1 text-3xl font-bold">المنتجات</h1><p className="mt-2 text-sm text-slate-500">أضف المنتجات وعدّل تفاصيلها وظهورها في المتجر.</p></div><button data-testid="button-add-product" onClick={()=>{setEditing(null);setAdding(true)}} className="btn-primary flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold"><Plus size={17}/> إضافة منتج</button></div>
    {products.isLoading?<div className="grid gap-3">{[1,2,3].map(i=><div key={i} className="skeleton h-20 rounded-2xl"/>)}</div>:products.isError?<Alert onRetry={()=>products.refetch()}>تعذر تحميل المنتجات.</Alert>:!products.data?.length?<div className="rounded-3xl border border-dashed border-blue-200 bg-white py-16 text-center"><Boxes className="mx-auto text-blue-200" size={36}/><h3 className="mt-3 font-bold">ابدأ بإضافة منتجات متجرك</h3><button onClick={()=>setAdding(true)} className="btn-primary mt-4 rounded-xl px-4 py-2 text-sm font-bold">إضافة أول منتج</button></div>:<div className="grid gap-3">{products.data.map(p=><article key={p.id} data-testid={`admin-product-${p.id}`} className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4"><div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-blue-50">{p.imageUrl?<img src={p.imageUrl} alt="" className="h-full w-full object-contain"/>:<ShoppingBag className="text-blue-200"/>}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-extrabold">{p.title}</h3><span className={`status-pill ${p.isActive?'delivered':'await'}`}>{p.isActive?'ظاهر في المتجر':'غير نشط'}</span></div><p className="mt-1 line-clamp-1 text-xs text-slate-500">{p.description}</p><div className="mt-2 text-sm font-extrabold text-[#0038A8]">{money(p.priceJod)}</div></div><div className="flex gap-2"><button data-testid={`button-edit-product-${p.id}`} onClick={()=>{setEditing(p);setAdding(true)}} className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:text-[#0038A8]" aria-label="تعديل المنتج"><Pencil size={16}/></button><button data-testid={`button-delete-product-${p.id}`} onClick={()=>setDeleteTarget(p)} className="rounded-xl border border-rose-100 p-2.5 text-rose-500 hover:bg-rose-50" aria-label="حذف المنتج"><Trash2 size={16}/></button></div></article>)}</div>}
    {(adding||editing)&&<div className="modal-backdrop" onClick={()=>{setAdding(false);setEditing(null)}}><form onSubmit={save} className="modal-panel max-w-xl p-6" onClick={e=>e.stopPropagation()} dir="rtl"><div className="flex justify-between"><div><div className="section-kicker">{editing?'تعديل المنتج':'منتج جديد'}</div><h2 className="mt-1 text-xl font-extrabold">{editing?'تحديث التفاصيل':'إضافة منتج للكتالوج'}</h2></div><button type="button" onClick={()=>{setAdding(false);setEditing(null)}} className="rounded-full bg-slate-100 p-2"><X size={18}/></button></div>
      <div className="mt-5 space-y-4"><label className="block text-xs font-bold text-slate-600">اسم المنتج<input required name="title" maxLength={120} defaultValue={editing?.title||''} data-testid="input-product-title" className="input-field mt-2"/></label><label className="block text-xs font-bold text-slate-600">الوصف<textarea name="description" maxLength={2000} defaultValue={editing?.description||''} data-testid="input-product-description" className="input-field mt-2 min-h-24"/></label><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-slate-600">السعر (د.أ)<input required type="number" name="priceJod" min="0.01" step="0.01" defaultValue={editing?.priceJod||''} data-testid="input-product-price" className="input-field mt-2" dir="ltr"/></label><label className="text-xs font-bold text-slate-600">رابط صورة المنتج<input id="product-image-url" name="imageUrl" defaultValue={editing?.imageUrl||''} data-testid="input-product-image-url" className="input-field mt-2" dir="ltr" placeholder="https://..."/></label></div>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50 py-3 text-xs font-bold text-[#0038A8]"><ImagePlus size={17}/>{busy?'جارٍ ضغط الصورة ورفعها':'اختر صورة من جهازك'}<input data-testid="input-product-upload" type="file" accept="image/*" className="sr-only" onChange={e=>upload(e.target.files?.[0])}/></label>
      <label className="flex items-center gap-2 text-xs font-bold text-slate-600"><input name="isActive" type="checkbox" defaultChecked={editing?.isActive??true} className="accent-[#0038A8]"/> عرض المنتج في المتجر</label></div>
      <button data-testid="button-save-product" disabled={busy||create.isPending||update.isPending} className="btn-primary mt-6 w-full rounded-xl py-3 font-bold">{editing?'حفظ التعديلات':'إضافة المنتج'}</button>
    </form></div>}
    {deleteTarget&&<div className="modal-backdrop" onClick={()=>setDeleteTarget(null)}><section className="modal-panel max-w-sm p-6 text-center" onClick={e=>e.stopPropagation()} dir="rtl"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-600"><Trash2/></div><h2 className="mt-4 text-lg font-extrabold">حذف المنتج؟</h2><p className="mt-2 text-sm text-slate-500">سيتم حذف «{deleteTarget.title}» من الكتالوج.</p><div className="mt-5 flex gap-2"><button onClick={()=>setDeleteTarget(null)} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold">إلغاء</button><button data-testid="button-confirm-delete-product" onClick={deleteProduct} disabled={remove.isPending} className="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white">حذف</button></div></section></div>}
  </div>;
}

function SettingsAdmin() {
  const qc=useQueryClient();const query=useGetAdminSettings();const update=useUpdateAdminSettings();const uploadMutation=useRequestAdminUploadUrl();
  const [whatsapp,setWhatsapp]=useState('');const [alias,setAlias]=useState('');const [accountName,setAccountName]=useState('');const [cliqPhone,setCliqPhone]=useState('');const [backgroundUrl,setBackgroundUrl]=useState('');const [overlay,setOverlay]=useState(35);const [ready,setReady]=useState(false);const [busy,setBusy]=useState(false);const [saved,setSaved]=useState(false);
  useEffect(()=>{if(query.data&&!ready){setWhatsapp(query.data.whatsappPhone);setAlias(query.data.cliqAlias);setAccountName(query.data.cliqAccountName);setCliqPhone(query.data.cliqPhone);setBackgroundUrl(query.data.backgroundImageUrl||'');setOverlay(query.data.backgroundOverlay);setReady(true)}},[query.data,ready]);
  async function save(e:FormEvent){e.preventDefault();const data:SettingsUpdate={whatsappPhone:whatsapp,cliqAlias:alias,cliqAccountName:accountName,cliqPhone,backgroundImageUrl:backgroundUrl||null,backgroundOverlay:overlay};try{await update.mutateAsync({data});await Promise.all([qc.invalidateQueries({queryKey:getGetAdminSettingsQueryKey()}),qc.invalidateQueries({queryKey:getGetStorefrontQueryKey()})]);setSaved(true);window.setTimeout(()=>setSaved(false),2500)}catch{}}
  async function upload(file?:File){if(!file)return;setBusy(true);try{const compressed=await compressStoreImage(file);const signed=await uploadMutation.mutateAsync({data:{name:compressed.name,size:compressed.size,contentType:'image/jpeg',purpose:'background'}});const r=await fetch(signed.uploadURL,{method:'PUT',headers:{'Content-Type':compressed.type},body:compressed});if(!r.ok)throw new Error();setBackgroundUrl(`/api/storage${signed.objectPath}`)}catch{window.alert('تعذر رفع الصورة أو تحويلها. جرّب صورة أخرى من مكتبة الصور.')}finally{setBusy(false)}}
  if(query.isLoading)return <div className="space-y-4"><div className="skeleton h-12 w-60 rounded"/><div className="skeleton h-72 rounded-2xl"/></div>;
  if(query.isError)return <Alert onRetry={()=>query.refetch()}>تعذر تحميل إعدادات المتجر.</Alert>;
  return <div><div className="mb-7"><div className="section-kicker">تخصيص Prestava</div><h1 className="display-ar mt-1 text-3xl font-bold">إعدادات المتجر</h1><p className="mt-2 text-sm text-slate-500">تحديث بيانات التواصل والدفع ومظهر الصفحة الرئيسية.</p></div>
    <form onSubmit={save} className="max-w-3xl space-y-5">
      <section className="rounded-2xl border border-slate-100 bg-white p-5 md:p-7"><div className="mb-5 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-[#0038A8]"><Phone size={18}/></div><div><h2 className="font-extrabold">التواصل والدفع</h2><p className="mt-1 text-xs text-slate-400">هذه البيانات تظهر للعملاء عند الدفع.</p></div></div>
        <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-bold text-slate-600">رقم واتساب المتجر<input required type="tel" pattern="9627[0-9]{8}" title="أدخل الرقم بصيغة 9627XXXXXXXX" value={whatsapp} onChange={e=>setWhatsapp(e.target.value)} maxLength={12} data-testid="input-setting-whatsapp" className="input-field mt-2" dir="ltr" placeholder="9627XXXXXXXX"/></label><label className="text-xs font-bold text-slate-600">اسم كليك / المستفيد<input value={alias} onChange={e=>setAlias(e.target.value)} maxLength={80} data-testid="input-setting-cliq-alias" className="input-field mt-2" placeholder="معرّف كليك"/></label><label className="text-xs font-bold text-slate-600">اسم صاحب الحساب<input value={accountName} onChange={e=>setAccountName(e.target.value)} maxLength={120} data-testid="input-setting-cliq-account-name" className="input-field mt-2" placeholder="الاسم المسجل للحساب"/></label><label className="text-xs font-bold text-slate-600">رقم كليك<input value={cliqPhone} onChange={e=>setCliqPhone(e.target.value)} maxLength={32} data-testid="input-setting-cliq-phone" className="input-field mt-2" dir="ltr" placeholder="07XXXXXXXX"/></label></div>
      </section>
      <section className="rounded-2xl border border-slate-100 bg-white p-5 md:p-7"><div className="mb-5 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-50 text-cyan-700"><FileImage size={18}/></div><div><h2 className="font-extrabold">خلفية الصفحة الرئيسية</h2><p className="mt-1 text-xs text-slate-400">أضف صورة خلفية وتحكم بدرجة التعتيم.</p></div></div>
        {backgroundUrl&&<div className="mb-4 h-32 overflow-hidden rounded-xl bg-cover bg-center" style={{backgroundImage:`linear-gradient(rgba(0,35,100,.25),rgba(0,35,100,.25)),url("${backgroundUrl}")`}}/>}
        <label className="block text-xs font-bold text-slate-600">رابط صورة الخلفية<input value={backgroundUrl} onChange={e=>setBackgroundUrl(e.target.value)} data-testid="input-background-url" className="input-field mt-2" dir="ltr" placeholder="https://..."/></label>
        <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50 py-3 text-xs font-bold text-[#0038A8]"><ImagePlus size={17}/>{busy?'جارٍ ضغط الصورة ورفعها':'رفع صورة خلفية'}<input data-testid="input-background-upload" type="file" accept="image/*" className="sr-only" onChange={e=>upload(e.target.files?.[0])}/></label>
        <div className="mt-5"><div className="mb-2 flex justify-between text-xs font-bold"><label htmlFor="overlay-control">درجة التعتيم</label><span className="text-[#0038A8]">{overlay}%</span></div><input id="overlay-control" data-testid="input-background-overlay" type="range" min="0" max="90" value={overlay} onChange={e=>setOverlay(Number(e.target.value))} className="w-full accent-[#0038A8]"/></div>
      </section>
      <div className="flex flex-wrap items-center gap-3"><button data-testid="button-save-settings" disabled={update.isPending||busy} className="btn-primary flex items-center gap-2 rounded-xl px-6 py-3 font-bold">{update.isPending?<LoaderCircle className="animate-spin" size={17}/>:<Check size={17}/>} حفظ الإعدادات</button>{saved&&<span className="text-sm font-bold text-emerald-700">تم حفظ التغييرات</span>}{update.isError&&<span className="text-sm text-rose-600">تعذر الحفظ، حاول مجدداً.</span>}</div>
    </form>
  </div>;
}

function RoutedErrorBoundary({children}:{children:ReactNode}) { const [location]=useLocation();return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>; }
function Router() { return <RoutedErrorBoundary><Switch><Route path="/" component={Storefront}/><Route path="/admin" component={Admin}/><Route path="/track" component={OrderTrackingPage}/><Route component={NotFound}/></Switch></RoutedErrorBoundary>; }
function App() { return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/,'')}><Router/></WouterRouter><Toaster/></TooltipProvider></QueryClientProvider>; }
export default App;
