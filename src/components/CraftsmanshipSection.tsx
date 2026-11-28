import { CRAFT_PILLARS, TESTIMONIALS } from '../data/catalog';
import type { Category } from '../types/store';

interface CraftsmanshipSectionProps {
  onSelectCategory: (category: Category) => void;
}

export function CraftsmanshipSection({ onSelectCategory }: CraftsmanshipSectionProps) {
  return (
    <section id="craftsmanship" className="py-14 sm:py-20 bg-[#F3EFEA] border-t border-[#E5DFD7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Craftsmanship Heritage Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pb-14 border-b border-[#E5DFD7]">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.14em] text-[#9A7B4F] mb-3">
              LavelRuhh কারিগরি ও ঐতিহ্য
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1917] [text-wrap:balance] mb-5">
              বাংলার তাঁত, কুন্দন শিল্প ও মডেস্ট ফ্যাশনের এক অনন্য মেলবন্ধন।
            </h2>
            <p className="text-[15px] leading-[1.75] text-[#6B6560] max-w-prose">
              বিক্ষিপ্ত কারখানার বদলে LavelRuhh সরাসরি নারায়ণগঞ্জের জামদানি তাঁতি, মডেস্ট টেইলর,
              অর্গানিক শিশু পোশাক শিল্পী এবং ঐতিহ্যবাহী গহনার কারিগরদের সাথে কাজ করে—যাতে
              আপনার পরিবারের প্রতিটি উৎসবে থাকে একই মান ও আভিজাত্য।
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E5DFD7]">
            {CRAFT_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3"
              >
                <div className="sm:max-w-xl">
                  <div className="flex items-baseline gap-3 mb-1">
                    <span className="text-xs font-medium text-[#9A7B4F] tabular-nums">
                      {pillar.index}.
                    </span>
                    <h3 className="font-sans text-base font-semibold text-[#1C1917]">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-[#6B6560] pl-7">{pillar.detail}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCategory(pillar.category)}
                  className="pl-7 sm:pl-0 text-xs font-medium text-[#6E2535] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {pillar.category} দেখুন
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Adjacent Verified Customer Reviews */}
        <div className="pt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#9A7B4F] mb-1.5">
                গ্রাহকদের অভিজ্ঞতা
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                বিবাহ, ঈদ ও পারিবারিক আনন্দের অংশীদার
              </h3>
            </div>
            <p className="text-xs text-[#6B6560] tabular-nums">
              ২০২৬ সালে ৪২০+ অর্ডারে গড় রেটিং ৪.৯ / ৫
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {TESTIMONIALS.map((review) => (
              <blockquote
                key={review.id}
                className="bg-[#FAF8F5] border border-[#E5DFD7] rounded-xl p-6 flex flex-col justify-between gap-6"
              >
                <p className="text-sm leading-[1.75] text-[#1C1917]">“{review.quote}”</p>
                <footer className="pt-4 border-t border-[#E5DFD7]">
                  <p className="text-sm font-semibold text-[#1C1917]">{review.author}</p>
                  <p className="text-xs text-[#6B6560] mt-0.5">
                    {review.location} · {review.purchasedItem}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
