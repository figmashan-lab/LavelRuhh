export type Category = 'সব' | 'গহনা' | 'ড্রেস' | 'বেবি ড্রেস' | 'হিজাব' | 'শাড়ি';

export type ProductCategory = Exclude<Category, 'সব'>;

export type AtelierMotif =
  | 'jewellery-drop'
  | 'dress-abaya'
  | 'baby-romper'
  | 'hijab-pleat'
  | 'shari-katan';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  material: string;
  price: number;
  image?: string;
  driveFileId?: string;
  source?: 'atelier' | 'drive' | 'sheet';
  motif?: AtelierMotif;
  swatches?: string[];
  featured: boolean;
  availability: 'স্টকে আছে' | 'সীমিত সংস্করণ';
  description: string;
  craftNote: string;
  variants: string[];
  variantLabel: string;
}

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

export interface OrderReceipt {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: 'ক্যাশ অন ডেলিভারি' | 'কার্ড পেমেন্ট';
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  placedAt: string;
}

export interface CraftPillar {
  index: string;
  category: ProductCategory;
  title: string;
  detail: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  location: string;
  purchasedItem: string;
}

export interface StoreConfig {
  whatsappNumber: string;
  driveRootFolderId: string;
  sheetId: string;
  sheetTabName: string;
  publicSheetUrl: string;
  autoSyncMinutes: number; // 0 = off, 1 = 1 min, 5 = 5 min
  lastSyncedAt: string | null;
  syncSourceLabel: string | null;
}
