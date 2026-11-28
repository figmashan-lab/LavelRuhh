import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { Category } from '../types/store';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigateCategory: (category: Category) => void;
}

export function Navbar({
  cartCount,
  onOpenCart,
  onNavigateCategory,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCategoryClick = (category: Category) => {
    setMobileOpen(false);
    onNavigateCategory(category);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E5DFD7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E2535] rounded-sm"
        >
          LavelRuhh
        </a>

        {/* Zone 2: 5 concise single-line Bengali navigation links */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B6560]"
        >
          <button
            type="button"
            onClick={() => handleCategoryClick('সব')}
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#6E2535] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            কালেকশন
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('গহনা')}
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#6E2535] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            গহনা
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('ড্রেস')}
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#6E2535] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            ড্রেস
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('বেবি ড্রেস')}
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#6E2535] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            বেবি ড্রেস
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('শাড়ি')}
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#6E2535] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            হিজাব ও শাড়ি
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`শপিং ব্যাগ খুলুন (${cartCount} টি পণ্য)`}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium text-white bg-[#6E2535] hover:bg-[#561B28] transition-colors rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#6E2535]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">ব্যাগ ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#1C1917] hover:bg-[#F3EFEA] rounded-md transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5DFD7] bg-[#FAF8F5] px-4 py-4">
          <nav aria-label="মোবাইল নেভিগেশন" className="flex flex-col gap-1">
            {(
              [
                ['সব কালেকশন', 'সব'],
                ['গহনা', 'গহনা'],
                ['ড্রেস', 'ড্রেস'],
                ['বেবি ড্রেস', 'বেবি ড্রেস'],
                ['হিজাব', 'হিজাব'],
                ['শাড়ি', 'শাড়ি'],
              ] as const
            ).map(([label, category]) => (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryClick(category)}
                className="w-full text-left px-3 py-2.5 min-h-[44px] text-sm font-medium text-[#1C1917] hover:bg-[#F3EFEA] rounded-md transition-colors cursor-pointer"
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
