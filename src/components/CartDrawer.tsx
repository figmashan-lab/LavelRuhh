import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem, OrderReceipt } from '../types/store';
import { buildCartWhatsAppUrl } from '../utils/whatsapp';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  whatsappNumber: string;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onClearCart: () => void;
}

const FREE_DELIVERY_THRESHOLD = 5000;
const STANDARD_DELIVERY_FEE = 120;

export function CartDrawer({
  isOpen,
  items,
  whatsappNumber,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('ঢাকা');
  const [paymentMethod, setPaymentMethod] = useState<'ক্যাশ অন ডেলিভারি' | 'কার্ড পেমেন্ট'>(
    'ক্যাশ অন ডেলিভারি'
  );
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && items.length > 0 && step === 'confirmed') {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const total = subtotal + deliveryFee;
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const whatsappBagUrl = buildCartWhatsAppUrl(
    whatsappNumber,
    items,
    subtotal,
    deliveryFee,
    total,
    {
      name: customerName.trim(),
      phone: phone.trim(),
      city: city.trim(),
      address: address.trim(),
    }
  );

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setFormError('অনুগ্রহ করে আপনার নাম, ফোন নম্বর, শহর ও ডেলিভারি ঠিকানা লিখুন।');
      return;
    }

    if (phone.replace(/\D/g, '').length < 8) {
      setFormError('সঠিক মোবাইল নম্বর দিন।');
      return;
    }

    const orderNum = `LR-${Math.floor(1040 + Math.random() * 8900)}`;
    const newReceipt: OrderReceipt = {
      orderNumber: orderNum,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      paymentMethod,
      items: [...items],
      subtotal,
      deliveryFee,
      total,
      placedAt: new Date().toLocaleDateString('bn-BD', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setReceipt(newReceipt);
    onClearCart();
    setStep('confirmed');
  };

  const handleCloseAndReset = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setReceipt(null);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="শপিং ব্যাগ"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
      onClick={handleCloseAndReset}
    >
      <aside
        className="w-full max-w-md bg-[#FAF8F5] h-full border-l border-[#E5DFD7] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E5DFD7] flex items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="ব্যাগে ফিরে যান"
                className="p-1.5 -ml-1.5 text-[#6B6560] hover:text-[#1C1917] rounded-md cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
              {step === 'bag' && 'শপিং ব্যাগ'}
              {step === 'checkout' && 'ডেলিভারি ও অর্ডার'}
              {step === 'confirmed' && 'অর্ডার নিশ্চিত হয়েছে'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            aria-label="শপিং ব্যাগ বন্ধ করুন"
            className="w-10 h-10 inline-flex items-center justify-center text-[#6B6560] hover:text-[#1C1917] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && receipt ? (
            <div className="py-4 space-y-6">
              <div className="p-5 bg-white border border-[#E5DFD7] rounded-lg">
                <div className="flex items-center gap-2.5 text-[#6E2535] mb-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-semibold">
                    অর্ডার #{receipt.orderNumber} নিশ্চিত — প্যাকিং চলছে
                  </span>
                </div>
                <p className="text-sm text-[#6B6560] leading-relaxed">
                  ধন্যবাদ, <strong className="text-[#1C1917]">{receipt.customerName}</strong>।
                  আমাদের ঢাকা আতেলিয়ের থেকে শীঘ্রই{' '}
                  <span className="tabular-nums text-[#1C1917]">{receipt.phone}</span> নম্বরে
                  কল করে ডেলিভারি নিশ্চিত করা হবে।
                </p>
              </div>

              <div className="bg-white border border-[#E5DFD7] rounded-lg p-5 space-y-3 text-sm">
                <p className="text-xs font-semibold text-[#6B6560]">
                  অর্ডার রসিদ · {receipt.placedAt}
                </p>
                <div className="divide-y divide-[#E5DFD7]">
                  {receipt.items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.variant}`}
                      className="py-2.5 flex items-baseline justify-between gap-3"
                    >
                      <div>
                        <p className="font-medium text-[#1C1917]">{item.product.name}</p>
                        <p className="text-xs text-[#6B6560]">
                          {item.variant} · {item.quantity} টি
                        </p>
                      </div>
                      <span className="font-medium text-[#1C1917] tabular-nums shrink-0">
                        ৳{(item.product.price * item.quantity).toLocaleString('en-US')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#E5DFD7] space-y-1.5 text-xs text-[#6B6560]">
                  <div className="flex justify-between">
                    <span>পেমেন্ট মাধ্যম</span>
                    <span className="text-[#1C1917] font-medium">{receipt.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ঠিকানা</span>
                    <span className="text-[#1C1917] text-right max-w-[200px]">
                      {receipt.address}, {receipt.city}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E5DFD7] text-sm font-semibold text-[#1C1917]">
                    <span>মোট প্রদেয়</span>
                    <span className="tabular-nums">৳{receipt.total.toLocaleString('en-US')}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseAndReset}
                className="w-full py-3 min-h-[44px] text-sm font-medium bg-[#6E2535] text-white rounded-md hover:bg-[#561B28] transition-colors cursor-pointer"
              >
                আরও কেনাকাটা করুন
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#9A7B4F] mb-4" aria-hidden="true" />
              <p className="font-display text-2xl text-[#1C1917] mb-2">আপনার ব্যাগ খালি</p>
              <p className="text-sm text-[#6B6560] max-w-xs mb-6">
                LavelRuhh-এর গহনা, ড্রেস, বেবি ড্রেস, হিজাব ও তাঁতের শাড়ি থেকে আপনার পছন্দের
                পণ্য বেছে নিন।
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 min-h-[42px] text-xs font-medium bg-[#6E2535] text-white rounded-md hover:bg-[#561B28] transition-colors cursor-pointer"
              >
                কালেকশন দেখুন
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-5">
              <div className="p-3.5 bg-[#F3EFEA] border border-[#E5DFD7] rounded-md text-xs text-[#1C1917]">
                {remainingForFreeDelivery === 0 ? (
                  <span>আপনার অর্ডারে ফ্রি কুরিয়ার ডেলিভারি যুক্ত হয়েছে।</span>
                ) : (
                  <span>
                    আরও{' '}
                    <strong className="tabular-nums">
                      ৳{remainingForFreeDelivery.toLocaleString('en-US')}
                    </strong>{' '}
                    যোগ করলেই সারা দেশে ফ্রি ডেলিভারি।
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#E5DFD7]">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.variant}`}
                    className="py-4 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-[#6B6560]">{item.product.category}</p>
                      <h3 className="text-sm font-semibold text-[#1C1917] leading-snug mt-0.5">
                        {item.product.name}
                      </h3>
                      <p className="text-xs text-[#6B6560] mt-1">{item.variant}</p>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="inline-flex items-center border border-[#E5DFD7] bg-white rounded-md">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.product.id, item.variant, -1)
                            }
                            aria-label={`${item.product.name} পরিমাণ কমান`}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#1C1917] hover:bg-[#F3EFEA] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.product.id, item.variant, 1)
                            }
                            aria-label={`${item.product.name} পরিমাণ বাড়ান`}
                            className="w-8 h-8 inline-flex items-center justify-center text-[#1C1917] hover:bg-[#F3EFEA] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id, item.variant)}
                          aria-label={`${item.product.name} সরান`}
                          className="p-1.5 text-[#6B6560] hover:text-[#6E2535] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <span className="text-sm font-semibold text-[#1C1917] tabular-nums shrink-0">
                      ৳{(item.product.price * item.quantity).toLocaleString('en-US')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <form id="lavelruhh-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="p-3 bg-[#6E2535]/10 border border-[#6E2535]/30 rounded-md text-xs text-[#6E2535] font-medium"
                >
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  আপনার নাম
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="যেমন: নুসরাত জাহান"
                  className="w-full h-10 px-3 text-sm bg-white border border-[#E5DFD7] rounded-md text-[#1C1917] focus:outline-none focus:border-[#6E2535]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  মোবাইল নম্বর
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className="w-full h-10 px-3 text-sm bg-white border border-[#E5DFD7] rounded-md text-[#1C1917] focus:outline-none focus:border-[#6E2535]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-city"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  জেলা / শহর
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="ঢাকা"
                  className="w-full h-10 px-3 text-sm bg-white border border-[#E5DFD7] rounded-md text-[#1C1917] focus:outline-none focus:border-[#6E2535]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-[#1C1917] mb-1.5"
                >
                  বিস্তারিত ডেলিভারি ঠিকানা
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাড়ি নং, রোড নং, এলাকা"
                  className="w-full p-3 text-sm bg-white border border-[#E5DFD7] rounded-md text-[#1C1917] focus:outline-none focus:border-[#6E2535]"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#1C1917] mb-2">
                  পেমেন্ট পদ্ধতি
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['ক্যাশ অন ডেলিভারি', 'কার্ড পেমেন্ট'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2.5 px-3 min-h-[42px] text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-[#6E2535] text-white border-[#6E2535]'
                          : 'bg-white text-[#1C1917] border-[#E5DFD7] hover:border-[#6E2535]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-5 bg-white border-t border-[#E5DFD7] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6B6560]">
                <span>সাবটোটাল</span>
                <span className="tabular-nums">৳{subtotal.toLocaleString('en-US')}</span>
              </div>
              <div className="flex justify-between text-[#6B6560]">
                <span>কুরিয়ার ডেলিভারি</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'ফ্রি' : `৳${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5DFD7] font-semibold text-[#1C1917] text-base">
                <span>মোট</span>
                <span className="tabular-nums">৳{total.toLocaleString('en-US')}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <div className="space-y-2">
                <a
                  href={whatsappBagUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[46px] text-sm font-medium bg-[#6E2535] hover:bg-[#561B28] text-white rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>হোয়াটসঅ্যাপে পুরো ব্যাগ অর্ডার করুন</span>
                </a>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full py-2.5 min-h-[42px] text-xs font-medium bg-[#F3EFEA] hover:bg-[#EAE3D8] text-[#1C1917] border border-[#E5DFD7] rounded-md transition-colors cursor-pointer"
                >
                  ফর্ম পূরণ করে ক্যাশ অন ডেলিভারি অর্ডার দিন
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="submit"
                  form="lavelruhh-checkout-form"
                  className="w-full py-3 min-h-[46px] text-sm font-medium bg-[#6E2535] hover:bg-[#561B28] text-white rounded-md transition-colors cursor-pointer"
                >
                  অর্ডার কনফার্ম করুন — ৳{total.toLocaleString('en-US')}
                </button>
                <a
                  href={whatsappBagUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 min-h-[42px] text-xs font-medium bg-[#F3EFEA] hover:bg-[#EAE3D8] text-[#1C1917] border border-[#E5DFD7] rounded-md transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#6E2535]" aria-hidden="true" />
                  <span>তথ্যসহ হোয়াটসঅ্যাপে পাঠান</span>
                </a>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
