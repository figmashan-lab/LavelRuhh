import { useState, type FormEvent } from 'react';
import { Check, FolderSync, MessageCircle } from 'lucide-react';
import type { Category } from '../types/store';
import { cleanWhatsAppNumber, formatWhatsAppDisplay } from '../utils/whatsapp';

interface FooterProps {
  whatsappNumber: string;
  onSelectCategory: (category: Category) => void;
  onOpenSyncModal: () => void;
}

export function Footer({
  whatsappNumber,
  onSelectCategory,
  onOpenSyncModal,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('সঠিক ইমেইল ঠিকানা লিখুন।');
      return;
    }
    setSubscribed(true);
    setEmail('');
  };

  const whatsappDirect = `https://wa.me/${cleanWhatsAppNumber(whatsappNumber)}`;

  return (
    <footer className="bg-[#FAF8F5] border-t border-[#E5DFD7] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#E5DFD7]">
          {/* Brand & WhatsApp Contact */}
          <div className="md:col-span-5 space-y-3">
            <p className="font-display text-2xl font-semibold text-[#1C1917]">LavelRuhh</p>
            <p className="text-sm text-[#6B6560] leading-relaxed max-w-sm">
              ঐতিহ্যবাহী কুন্দন গহনা, অভিজাত মডেস্ট ড্রেস, অর্গানিক বেবি ড্রেস, মালবেরি সিল্ক
              হিজাব এবং ঢাকাই জামদানি শাড়ির এক্সক্লুসিভ বাংলা আতেলিয়ের।
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
              <a
                href={whatsappDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#6E2535] hover:underline underline-offset-4 tabular-nums"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>হোয়াটসঅ্যাপ: {formatWhatsAppDisplay(whatsappNumber)}</span>
              </a>
              <button
                type="button"
                onClick={onOpenSyncModal}
                className="inline-flex items-center gap-1.5 font-medium text-[#1C1917] hover:text-[#6E2535] hover:underline underline-offset-4 cursor-pointer"
              >
                <FolderSync className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ড্রাইভ / শীট সেটআপ</span>
              </button>
            </div>
            <p className="text-xs text-[#6B6560]">
              রোড ১১, বনানী, ঢাকা · প্রতিদিন সকাল ১১:০০ – রাত ৮:৩০
            </p>
          </div>

          {/* Categories */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#1C1917] mb-3.5">কালেকশনসমূহ</h3>
            <ul className="space-y-2 text-sm text-[#6B6560]">
              {(
                ['গহনা', 'ড্রেস', 'বেবি ড্রেস', 'হিজাব', 'শাড়ি'] as Exclude<
                  Category,
                  'সব'
                >[]
              ).map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className="hover:text-[#6E2535] transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-[#1C1917] mb-3.5">
              ঈদ ও ব্রাইডাল প্রিভিউ তালিকা
            </h3>
            <p className="text-xs leading-relaxed text-[#6B6560] mb-3.5">
              সীমিত সংস্করণের জামদানি ও কুন্দন কালেকশন আসার সাথে সাথে প্রাইভেট আপডেট পান।
            </p>

            {subscribed ? (
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#6E2535] bg-[#F3EFEA] px-3.5 py-2.5 rounded-md border border-[#E5DFD7]">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>LavelRuhh প্রিভিউ তালিকায় যুক্ত হয়েছেন।</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-label="ইমেইল ঠিকানা"
                    className="flex-1 min-w-0 h-10 px-3 text-sm bg-white border border-[#E5DFD7] rounded-md text-[#1C1917] placeholder:text-[#6B6560]/60 focus:outline-none focus:border-[#6E2535]"
                  />
                  <button
                    type="submit"
                    className="px-4 h-10 text-xs font-medium bg-[#1C1917] hover:bg-[#6E2535] text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    যুক্ত হোন
                  </button>
                </div>
                {error && <p className="text-xs text-[#6E2535]">{error}</p>}
              </form>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6560]">
          <p>© {new Date().getFullYear()} LavelRuhh আতেলিয়ের। সর্বস্বত্ব সংরক্ষিত।</p>
          <p>ক্যাশ অন ডেলিভারি · সারা দেশে কুরিয়ার · ৭ দিনের সহজ এক্সচেঞ্জ</p>
        </div>
      </div>
    </footer>
  );
}
