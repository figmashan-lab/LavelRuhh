import { useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { HERO_IMAGE } from '../data/catalog';
import type { Category } from '../types/store';
import { cleanWhatsAppNumber, formatWhatsAppDisplay } from '../utils/whatsapp';

interface HeroSectionProps {
  whatsappNumber: string;
  onExploreCollection: () => void;
  onSelectCategory: (category: Category) => void;
  onOpenSyncModal: () => void;
}

export function HeroSection({
  whatsappNumber,
  onExploreCollection,
  onSelectCategory,
  onOpenSyncModal,
}: HeroSectionProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  const directInquiryUrl = `https://wa.me/${cleanWhatsAppNumber(whatsappNumber)}?text=${encodeURIComponent(
    'আসসালামু আলাইকুম LavelRuhh, আমি আপনাদের কালেকশন সম্পর্কে জানতে চাই।'
  )}`;

  const highlights: { label: string; detail: string; category?: Category }[] = [
    {
      label: 'ঐতিহ্যবাহী গহনা ও শাড়ি',
      detail: '২২ ক্যারেট কুন্দন, মুক্তার সেট ও নারায়ণগঞ্জের আসল জামদানি',
      category: 'শাড়ি',
    },
    {
      label: 'মডেস্ট ড্রেস ও বেবি কালেকশন',
      detail: 'র-সিল্ক আনারকলি ড্রেস ও অর্গানিক মসলিনের বেবি ফ্রক',
      category: 'বেবি ড্রেস',
    },
    {
      label: 'সরাসরি হোয়াটসঅ্যাপ অর্ডার',
      detail: `অর্ডার ও তথ্য: ${formatWhatsAppDisplay(whatsappNumber)}`,
    },
    {
      label: 'গুগল ড্রাইভ ও শীট অটো-সিঙ্ক',
      detail: 'ড্রাইভ বা শীটে ছবি যুক্ত করলেই স্টোরে অটো আপডেট হয়',
    },
  ];

  return (
    <section id="top" className="pt-8 pb-10 sm:pt-12 sm:pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 2-Column Balanced Luxury Split Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Bengali Editorial Story & Primary CTAs */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2 sm:py-4">
            <div>
              <p className="text-xs font-medium tracking-[0.12em] text-[#9A7B4F] mb-3">
                ঢাকা আতেলিয়ের · গহনা, পোশাক ও হ্যান্ডলুম শাড়ি
              </p>

              <h1 className="font-display text-[clamp(2.2rem,3.8vw,3.45rem)] leading-[1.18] font-semibold tracking-tight text-[#1C1917] [text-wrap:balance] mb-5">
                পরিবারের প্রতিটি উৎসবের জন্য LavelRuhh-এর অভিজাত সম্ভার।
              </h1>

              <p className="text-[15px] sm:text-base leading-[1.75] text-[#6B6560] max-w-prose mb-7">
                হাতে তৈরি কুন্দন গহনা, অভিজাত র-সিল্ক ড্রেস, শিশুর জন্য কোমল অর্গানিক বেবি ড্রেস,
                মালবেরি সিল্ক হিজাব এবং আসল তাঁতের জামদানি শাড়ি—সবকিছু এখন এক ছাদের নিচে। পছন্দ
                করে এক ক্লিকেই হোয়াটসঅ্যাপে অর্ডার করুন।
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onExploreCollection}
                  className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[46px] text-sm font-medium text-white bg-[#6E2535] hover:bg-[#561B28] transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6E2535]"
                >
                  <span>কালেকশন দেখুন</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href={directInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] text-sm font-medium text-[#1C1917] bg-[#F3EFEA] hover:bg-[#EAE3D8] border border-[#E5DFD7] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 text-[#6E2535]" aria-hidden="true" />
                  <span className="tabular-nums">{formatWhatsAppDisplay(whatsappNumber)}</span>
                </a>
              </div>
            </div>

            {/* Clean Unboxed Category Navigation */}
            <div className="mt-9 pt-6 border-t border-[#E5DFD7]">
              <div className="flex items-center justify-between gap-4 mb-2.5">
                <p className="text-xs text-[#6B6560]">ক্যাটাগরি অনুযায়ী দেখুন</p>
                <button
                  type="button"
                  onClick={onOpenSyncModal}
                  className="text-xs font-medium text-[#6E2535] hover:underline underline-offset-4 cursor-pointer"
                >
                  গুগল ড্রাইভ / শীট সেটআপ
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-medium text-[#1C1917]">
                {(
                  ['গহনা', 'ড্রেস', 'বেবি ড্রেস', 'হিজাব', 'শাড়ি'] as Exclude<
                    Category,
                    'সব'
                  >[]
                ).map((cat, idx, arr) => (
                  <span key={cat} className="inline-flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat)}
                      className="hover:text-[#6E2535] hover:underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {cat}
                    </button>
                    {idx < arr.length - 1 && (
                      <span aria-hidden="true" className="text-[#9A7B4F]">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Framed Editorial Campaign Showcase */}
          <div className="lg:col-span-7 relative overflow-hidden rounded-xl bg-[#F3EFEA] border border-[#E5DFD7] min-h-[340px] sm:min-h-[440px] lg:h-full">
            {!heroImgError ? (
              <img
                src={HERO_IMAGE}
                alt="LavelRuhh কালেকশন — রক্তিম জামদানি শাড়ি, ২২ ক্যারেট কুন্দন নেকলেস, সিল্ক হিজাব ও বেবি ড্রেস"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full lg:absolute lg:inset-0 object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[340px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F3EFEA] to-[#E6DDD1]">
                <p className="font-display text-3xl text-[#1C1917]">LavelRuhh</p>
                <p className="text-sm text-[#6B6560] mt-2">
                  গহনা · ড্রেস · বেবি ড্রেস · হিজাব · তাঁতের শাড়ি
                </p>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
              <p className="text-xs tracking-[0.12em] text-white/80 mb-1">
                উৎসব ও নিত্যদিনের সংগ্রহ
              </p>
              <p className="font-display text-xl sm:text-2xl font-medium">
                বধূসাজের জামদানি থেকে শুরু করে সোনামণির মসলিন ফ্রক
              </p>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Highlights Strip Below Hero */}
        <div className="mt-10 sm:mt-12 py-7 border-t border-b border-[#E5DFD7] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {highlights.map((item) => (
            <div key={item.label} className="flex flex-col justify-between">
              <div>
                <h2 className="font-sans text-sm font-semibold text-[#1C1917] mb-1">
                  {item.label}
                </h2>
                <p className="text-[13px] leading-relaxed text-[#6B6560]">{item.detail}</p>
              </div>
              {item.category && (
                <button
                  type="button"
                  onClick={() => onSelectCategory(item.category!)}
                  className="mt-3 text-left text-xs font-medium text-[#6E2535] hover:underline underline-offset-4 cursor-pointer w-fit"
                >
                  {item.category} দেখুন
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
