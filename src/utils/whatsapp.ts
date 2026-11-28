import type { CartItem, Product } from '../types/store';

export function cleanWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '8801711000000';
  // If user entered local BD number starting with 01..., prefix 88
  if (digits.startsWith('01') && digits.length === 11) {
    return `88${digits}`;
  }
  return digits;
}

export function formatWhatsAppDisplay(raw: string): string {
  const cleaned = cleanWhatsAppNumber(raw);
  if (cleaned.startsWith('880') && cleaned.length === 13) {
    return `+880 ${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
  }
  return `+${cleaned}`;
}

export function buildProductWhatsAppUrl(
  whatsappNumber: string,
  product: Product,
  variant: string,
  quantity = 1
): string {
  const cleanPhone = cleanWhatsAppNumber(whatsappNumber);
  const totalPrice = product.price * quantity;
  const driveRef = product.driveFileId
    ? `\nছবির ড্রাইভ লিংক: https://drive.google.com/file/d/${product.driveFileId}/view`
    : '';

  const message = [
    'আসসালামু আলাইকুম LavelRuhh,',
    'আমি নিচের পণ্যটি অর্ডার করতে চাই:',
    '',
    `পণ্যের নাম: ${product.name}`,
    `ক্যাটাগরি: ${product.category}`,
    `উপাদান: ${product.material}`,
    `${product.variantLabel}: ${variant}`,
    `পরিমাণ: ${quantity} টি`,
    `একক মূল্য: ৳${product.price.toLocaleString('en-US')}`,
    `মোট মূল্য: ৳${totalPrice.toLocaleString('en-US')}`,
    `পণ্য কোড: ${product.id}${driveRef}`,
    '',
    'দয়া করে ডেলিভারি ও কনফার্মেশন সম্পর্কে জানান।',
  ].join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildCartWhatsAppUrl(
  whatsappNumber: string,
  items: CartItem[],
  subtotal: number,
  deliveryFee: number,
  total: number,
  customer?: { name?: string; phone?: string; city?: string; address?: string }
): string {
  const cleanPhone = cleanWhatsAppNumber(whatsappNumber);

  const itemLines = items.map((item, idx) => {
    const lineTotal = item.product.price * item.quantity;
    const driveNote = item.product.driveFileId
      ? ` (Drive: https://drive.google.com/file/d/${item.product.driveFileId}/view)`
      : '';
    return `${idx + 1}. ${item.product.name} [${item.product.category}] — ${item.variant} × ${item.quantity} = ৳${lineTotal.toLocaleString('en-US')}${driveNote}`;
  });

  const customerLines =
    customer?.name || customer?.phone || customer?.address
      ? [
          '',
          'গ্রাহকের তথ্য:',
          customer.name ? `নাম: ${customer.name}` : '',
          customer.phone ? `ফোন: ${customer.phone}` : '',
          customer.city ? `শহর: ${customer.city}` : '',
          customer.address ? `ঠিকানা: ${customer.address}` : '',
        ].filter(Boolean)
      : [];

  const message = [
    'আসসালামু আলাইকুম LavelRuhh,',
    'আমার ব্যাগের নিচের পণ্যগুলো অর্ডার করতে চাই:',
    '',
    ...itemLines,
    '',
    `সাবটোটাল: ৳${subtotal.toLocaleString('en-US')}`,
    `ডেলিভারি চার্জ: ${deliveryFee === 0 ? 'ফ্রি' : `৳${deliveryFee}`}`,
    `সর্বমোট বিল: ৳${total.toLocaleString('en-US')}`,
    ...customerLines,
  ].join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
