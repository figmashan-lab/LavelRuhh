import { useMemo, useState } from 'react';
import { FolderSync, MessageCircle, Search, ShoppingBag, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_SUBTITLES, PRODUCT_CATEGORIES } from '../data/catalog';
import type { Category, Product, ProductCategory } from '../types/store';
import { buildProductWhatsAppUrl } from '../utils/whatsapp';
import { ProductVisual } from './AtelierCardVisual';

interface CollectionSectionProps {
  products: Product[];
  selectedCategory: Category;
  whatsappNumber: string;
  syncSourceLabel: string | null;
  onSelectCategory: (category: Category) => void;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onOpenSyncModal: () => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function CollectionSection({
  products,
  selectedCategory,
  whatsappNumber,
  syncSourceLabel,
  onSelectCategory,
  onOpenProduct,
  onQuickAdd,
  onOpenSyncModal,
}: CollectionSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      const matchesCat = selectedCategory === 'সব' || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.material.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return sorted;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const groupedByCategory = useMemo(() => {
    const groups: { category: ProductCategory; items: Product[] }[] = [];
    for (const cat of PRODUCT_CATEGORIES) {
      const items = filteredProducts.filter((p) => p.category === cat);
      if (items.length > 0) {
        groups.push({ category: cat, items });
      }
    }
    return groups;
  }, [filteredProducts]);

  const handleResetFilters = () => {
    onSelectCategory('সব');
    setSearchQuery('');
    setSortBy('featured');
  };

  const renderProductCard = (product: Product) => {
    const defaultVariant = product.variants[0] ?? 'স্ট্যান্ডার্ড';
    const whatsappHref = buildProductWhatsAppUrl(whatsappNumber, product, defaultVariant, 1);

    return (
      <article
        key={product.id}
        className="group flex flex-col bg-white border border-[#E5DFD7] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
      >
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6E2535]"
          aria-label={`${product.name} বিস্তারিত দেখুন`}
        >
          <ProductVisual product={product} />
        </button>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            {/* Unboxed Metadata Line (Zero Pills) */}
            <div className="flex items-center justify-between gap-2 text-xs text-[#6B6560] mb-1.5">
              <span className="truncate">
                {product.category} · {product.material}
              </span>
              {product.availability === 'সীমিত সংস্করণ' && (
                <span className="text-[#6E2535] font-medium shrink-0">সীমিত সংস্করণ</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenProduct(product)}
              className="text-left cursor-pointer"
            >
              <h3 className="font-display text-xl font-semibold text-[#1C1917] group-hover:text-[#6E2535] transition-colors leading-snug">
                {product.name}
              </h3>
            </button>

            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-base font-semibold text-[#1C1917] tabular-nums">
                ৳{product.price.toLocaleString('en-US')}
              </span>
              <button
                type="button"
                onClick={() => onOpenProduct(product)}
                className="text-xs font-medium text-[#6B6560] hover:text-[#6E2535] underline underline-offset-4 cursor-pointer"
              >
                বিস্তারিত ও সাইজ
              </button>
            </div>
          </div>

          {/* Action Row: Instant WhatsApp Order + Add to Bag */}
          <div className="pt-3.5 border-t border-[#E5DFD7]/80 grid grid-cols-2 gap-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-white bg-[#6E2535] hover:bg-[#561B28] transition-colors rounded-md whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>হোয়াটসঅ্যাপ অর্ডার</span>
            </a>

            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#1C1917] bg-[#F3EFEA] hover:bg-[#EAE3D8] border border-[#E5DFD7] transition-colors rounded-md whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>ব্যাগে যোগ</span>
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="collection" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#9A7B4F] mb-2">
              ক্যাটাগরি অনুযায়ী কালেকশন
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1C1917] [text-wrap:balance]">
              LavelRuhh এক্সক্লুসিভ ক্যাটালগ
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {syncSourceLabel && (
              <span className="text-xs text-[#6B6560]">সিঙ্কড: {syncSourceLabel}</span>
            )}
            <button
              type="button"
              onClick={onOpenSyncModal}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium text-[#1C1917] bg-[#F3EFEA] hover:bg-[#EAE3D8] border border-[#E5DFD7] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <FolderSync className="w-3.5 h-3.5 text-[#6E2535]" aria-hidden="true" />
              <span>ড্রাইভ / শীট অটো-সিঙ্ক</span>
            </button>
          </div>
        </div>

        {/* Interactive Filter Toolbar: Category Tabs + Search + Sort */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 mb-10 border-b border-[#E5DFD7]">
          <div
            role="tablist"
            aria-label="ক্যাটাগরি ফিল্টার"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F3EFEA] rounded-lg w-fit"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              const count =
                category === 'সব'
                  ? products.length
                  : products.filter((p) => p.category === category).length;

              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#6E2535] text-white shadow-xs'
                      : 'text-[#6B6560] hover:text-[#1C1917]'
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
          </div>

          {/* Search & Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-[#6B6560] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="শাড়ি, কুন্দন, ড্রেস, হিজাব খুঁজুন..."
                aria-label="পণ্য খুঁজুন"
                className="w-full h-10 pl-9 pr-8 text-sm bg-white border border-[#E5DFD7] rounded-md text-[#1C1917] placeholder:text-[#6B6560]/70 focus:outline-none focus:border-[#6E2535]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="খোঁজা মুছুন"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B6560] hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="মূল্য অনুযায়ী সাজান"
              className="h-10 px-3 text-sm bg-white border border-[#E5DFD7] rounded-md text-[#1C1917] focus:outline-none focus:border-[#6E2535] cursor-pointer"
            >
              <option value="featured">সাজানো: জনপ্রিয়</option>
              <option value="price-asc">দাম: কম থেকে বেশি</option>
              <option value="price-desc">দাম: বেশি থেকে কম</option>
            </select>
          </div>
        </div>

        {/* Empty State or Categorized Showcase */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-[#F3EFEA]/60 border border-[#E5DFD7] rounded-xl px-6">
            <p className="font-display text-2xl text-[#1C1917] mb-2">
              এই মুহূর্তে কোনো মিল পাওয়া যায়নি
            </p>
            <p className="text-sm text-[#6B6560] mb-6">
              অন্য ক্যাটাগরি নির্বাচন করুন অথবা সার্চ ফিল্টার রিসেট করুন।
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-5 py-2.5 min-h-[42px] text-xs font-medium bg-[#6E2535] text-white rounded-md hover:bg-[#561B28] transition-colors cursor-pointer"
            >
              সব কালেকশন দেখুন
            </button>
          </div>
        ) : selectedCategory === 'সব' && !searchQuery.trim() ? (
          /* Categorized Sections: Every Category Shown Separately */
          <div className="space-y-14">
            {groupedByCategory.map((group) => (
              <div key={group.category} className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#E5DFD7]">
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                      {group.category}
                    </h3>
                    <p className="text-xs text-[#6B6560] mt-0.5">
                      {CATEGORY_SUBTITLES[group.category]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(group.category)}
                    className="text-xs font-medium text-[#6E2535] hover:underline underline-offset-4 w-fit cursor-pointer tabular-nums"
                  >
                    সব {group.category} ({group.items.length} টি) দেখুন
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {group.items.map(renderProductCard)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map(renderProductCard)}
          </div>
        )}
      </div>
    </section>
  );
}
