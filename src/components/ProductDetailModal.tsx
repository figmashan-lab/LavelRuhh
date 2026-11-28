import { useEffect, useState } from 'react';
import { Check, MessageCircle, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import type { Product } from '../types/store';
import { buildProductWhatsAppUrl } from '../utils/whatsapp';
import { ProductVisual } from './AtelierCardVisual';

interface ProductDetailModalProps {
  product: Product | null;
  whatsappNumber: string;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  whatsappNumber,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? 'স্ট্যান্ডার্ড');
      setQuantity(1);
      setJustAdded(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant = selectedVariant || product.variants[0] || 'স্ট্যান্ডার্ড';
  const whatsappUrl = buildProductWhatsAppUrl(whatsappNumber, product, activeVariant, quantity);

  const handleAdd = () => {
    onAddToCart(product, activeVariant, quantity);
    setJustAdded(true);
    window.setTimeout(() => {
      setJustAdded(false);
    }, 1400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF8F5] border border-[#E5DFD7] rounded-xl shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="পণ্যের বিবরণ বন্ধ করুন"
          className="absolute top-3 right-3 z-10 inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#FAF8F5]/95 border border-[#E5DFD7] text-[#1C1917] hover:bg-[#F3EFEA] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Product Visual */}
        <div className="md:col-span-6 p-6 bg-[#F3EFEA] flex flex-col justify-between gap-4 border-b md:border-b-0 md:border-r border-[#E5DFD7]">
          <ProductVisual product={product} className="rounded-lg" />
          <div className="pt-2">
            <p className="text-xs font-semibold text-[#9A7B4F] mb-1">কাপড় ও যত্নের নির্দেশনা</p>
            <p className="text-xs leading-relaxed text-[#6B6560]">{product.craftNote}</p>
          </div>
        </div>

        {/* Right: Contiguous Purchase & WhatsApp Order Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.08em] text-[#6B6560] mb-2">
              {product.category} · {product.material}
            </p>

            <h2
              id="pdp-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight mb-3 pr-8"
            >
              {product.name}
            </h2>

            <div className="flex items-baseline gap-4 mb-5">
              <span className="text-xl font-semibold text-[#1C1917] tabular-nums">
                ৳{product.price.toLocaleString('en-US')}
              </span>
              <span className="text-xs font-medium text-[#6E2535]">
                {product.availability} — ২৪ ঘণ্টার মধ্যে ডিসপ্যাচ
              </span>
            </div>

            <p className="text-sm leading-[1.7] text-[#6B6560] mb-6">{product.description}</p>

            {/* Variant Selector */}
            <div className="mb-6">
              <label className="block text-xs font-semibold text-[#1C1917] mb-2.5">
                {product.variantLabel} নির্বাচন করুন
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = activeVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#6E2535] text-white border-[#6E2535]'
                          : 'bg-white text-[#1C1917] border-[#E5DFD7] hover:border-[#6E2535]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-2.5">পরিমাণ</label>
              <div className="inline-flex items-center border border-[#E5DFD7] bg-white rounded-md">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="পরিমাণ কমান"
                  className="w-10 h-10 inline-flex items-center justify-center text-[#1C1917] hover:bg-[#F3EFEA] transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="পরিমাণ বাড়ান"
                  className="w-10 h-10 inline-flex items-center justify-center text-[#1C1917] hover:bg-[#F3EFEA] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-[#E5DFD7] flex flex-col gap-2.5">
            {/* Primary WhatsApp Direct Order with ALL Details */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-medium text-white bg-[#6E2535] hover:bg-[#561B28] rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">
                হোয়াটসঅ্যাপে অর্ডার করুন — ৳{(product.price * quantity).toLocaleString('en-US')}
              </span>
            </a>

            <button
              type="button"
              onClick={handleAdd}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-medium text-[#1C1917] bg-[#F3EFEA] hover:bg-[#EAE3D8] border border-[#E5DFD7] rounded-md transition-colors cursor-pointer"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4 text-[#6E2535]" aria-hidden="true" />
                  <span>ব্যাগে যোগ করা হয়েছে</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>শপিং ব্যাগে রাখুন</span>
                </>
              )}
            </button>

            <p className="text-xs text-center text-[#6B6560] pt-1">
              সারা দেশে ক্যাশ অন ডেলিভারি · ৳৫,০০০+ অর্ডারে ফ্রি কুরিয়ার
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
