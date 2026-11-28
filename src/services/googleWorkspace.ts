import type { Product, ProductCategory } from '../types/store';

export interface DriveFolderItem {
  id: string;
  name: string;
}

export interface SpreadsheetMeta {
  spreadsheetId: string;
  title: string;
  tabs: string[];
}

const CATEGORY_DEFAULT_PRICES: Record<ProductCategory, number> = {
  গহনা: 4500,
  ড্রেস: 6500,
  'বেবি ড্রেস': 2200,
  হিজাব: 1450,
  শাড়ি: 9800,
};

const CATEGORY_DEFAULT_VARIANTS: Record<ProductCategory, { label: string; variants: string[] }> = {
  গহনা: { label: 'ফিনিশ', variants: ['অ্যান্টিক গোল্ড', 'রোজ গোল্ড'] },
  ড্রেস: { label: 'সাইজ', variants: ['S (৩৬)', 'M (৩৮)', 'L (৪০)', 'XL (৪২)'] },
  'বেবি ড্রেস': { label: 'বয়স', variants: ['০–৬ মাস', '৬–১২ মাস', '১–২ বছর'] },
  হিজাব: { label: 'রং / মাপ', variants: ['স্ট্যান্ডার্ড (১৮০×৭০ সেমি)'] },
  শাড়ি: { label: 'দৈর্ঘ্য', variants: ['৫.৫ মিটার + ব্লাউজ পিস'] },
};

export function extractGoogleDriveId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Direct Drive ID
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed) && !trimmed.includes('http')) {
    return trimmed;
  }

  // https://drive.google.com/file/d/FILE_ID/view or /folders/FOLDER_ID
  const pathMatch = trimmed.match(/\/(?:file\/d|folders|d)\/([a-zA-Z0-9_-]{15,})/);
  if (pathMatch?.[1]) return pathMatch[1];

  // ?id=FILE_ID
  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
  if (queryMatch?.[1]) return queryMatch[1];

  return null;
}

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed) && !trimmed.includes('http')) {
    return trimmed;
  }

  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{15,})/);
  return match?.[1] ?? null;
}

export function resolveProductImageUrl(imageInput: string): { url: string; driveFileId?: string } {
  const trimmed = imageInput.trim();
  if (!trimmed) return { url: '' };

  // Local bundled asset
  if (trimmed.startsWith('/src/') || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return { url: trimmed };
  }

  // Google Drive link or ID
  const driveId = extractGoogleDriveId(trimmed);
  if (driveId && (trimmed.includes('drive.google.com') || !trimmed.startsWith('http'))) {
    return {
      url: `https://lh3.googleusercontent.com/d/${driveId}=w1000`,
      driveFileId: driveId,
    };
  }

  return { url: trimmed };
}

export function normalizeCategoryName(raw: string): ProductCategory {
  const val = raw.trim().toLowerCase();
  if (
    val.includes('baby') ||
    val.includes('বেবি') ||
    val.includes('শিশু') ||
    val.includes('বাচ্চা') ||
    val.includes('kids') ||
    val.includes('frock')
  ) {
    return 'বেবি ড্রেস';
  }
  if (
    val.includes('jewel') ||
    val.includes('juwel') ||
    val.includes('গহনা') ||
    val.includes('গয়না') ||
    val.includes('kundan') ||
    val.includes('necklace') ||
    val.includes('earring')
  ) {
    return 'গহনা';
  }
  if (val.includes('hijab') || val.includes('হিজাব') || val.includes('scarf') || val.includes('ওড়না')) {
    return 'হিজাব';
  }
  if (
    val.includes('shari') ||
    val.includes('saree') ||
    val.includes('শাড়ি') ||
    val.includes('শাড়ি') ||
    val.includes('jamdani') ||
    val.includes('katan')
  ) {
    return 'শাড়ি';
  }
  if (
    val.includes('dress') ||
    val.includes('ড্রেস') ||
    val.includes('পোশাক') ||
    val.includes('abaya') ||
    val.includes('kurti') ||
    val.includes('কামিজ') ||
    val.includes('গাউন')
  ) {
    return 'ড্রেস';
  }
  return 'ড্রেস';
}

function parseDriveFilename(fileName: string, category: ProductCategory): { name: string; price: number } {
  const withoutExt = fileName.replace(/\.[^/.]+$/, '');
  // Supports format like "Kundan_Choker__6850" or "Jamdani Sari - 12500"
  const priceMatch = withoutExt.match(/(?:__|[-–]\s*|\s+)(\d{3,6})$/);
  const price = priceMatch ? Number(priceMatch[1]) : CATEGORY_DEFAULT_PRICES[category];
  const rawName = priceMatch ? withoutExt.slice(0, priceMatch.index) : withoutExt;
  const cleanName = rawName.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return {
    name: cleanName || `${category} কালেকশন`,
    price: Number.isFinite(price) && price > 0 ? price : CATEGORY_DEFAULT_PRICES[category],
  };
}

export async function fetchDriveFolders(accessToken: string): Promise<DriveFolderItem[]> {
  const q = encodeURIComponent(
    "mimeType = 'application/vnd.google-apps.folder' and trashed = false"
  );
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&orderBy=modifiedTime%20desc&pageSize=30`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error('গুগল ড্রাইভ ফোল্ডার তালিকা লোড করা যায়নি।');
  }
  const data = (await res.json()) as { files?: DriveFolderItem[] };
  return data.files ?? [];
}

async function fetchDriveImagesInFolder(
  accessToken: string,
  folderId: string
): Promise<{ id: string; name: string; thumbnailLink?: string; webContentLink?: string }[]> {
  const q = encodeURIComponent(
    `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`
  );
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,thumbnailLink,webContentLink)&orderBy=createdTime%20desc&pageSize=50`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error('ফোল্ডার থেকে ছবি পড়া সম্ভব হয়নি।');
  }
  const data = (await res.json()) as {
    files?: { id: string; name: string; thumbnailLink?: string; webContentLink?: string }[];
  };
  return data.files ?? [];
}

export async function syncFromDriveFolderTree(
  accessToken: string,
  rootFolderInput: string
): Promise<Product[]> {
  const rootFolderId = extractGoogleDriveId(rootFolderInput) || rootFolderInput.trim();
  if (!rootFolderId) {
    throw new Error('সঠিক গুগল ড্রাইভ ফোল্ডার আইডি বা লিংক দিন।');
  }

  // First inspect subfolders inside rootFolderId (category folders)
  const subQ = encodeURIComponent(
    `'${rootFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  const subRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${subQ}&fields=files(id,name)&pageSize=20`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!subRes.ok) {
    throw new Error('ড্রাইভ ফোল্ডারটি পাওয়া যায়নি বা আপনার অনুমতি নেই।');
  }
  const subData = (await subRes.json()) as { files?: DriveFolderItem[] };
  const subfolders = subData.files ?? [];

  const syncedProducts: Product[] = [];

  if (subfolders.length > 0) {
    for (const folder of subfolders) {
      const category = normalizeCategoryName(folder.name);
      const images = await fetchDriveImagesInFolder(accessToken, folder.id);
      const defaults = CATEGORY_DEFAULT_VARIANTS[category];

      images.forEach((file, idx) => {
        const { name, price } = parseDriveFilename(file.name, category);
        syncedProducts.push({
          id: `drive-${file.id}`,
          name,
          category,
          material: 'গুগল ড্রাইভ আর্কাইভ · অরিজিনাল কালেকশন',
          price,
          image: `https://lh3.googleusercontent.com/d/${file.id}=w1000`,
          driveFileId: file.id,
          source: 'drive',
          featured: idx < 2,
          availability: 'স্টকে আছে',
          description: `সরাসরি গুগল ড্রাইভ "${folder.name}" ক্যাটাগরি ফোল্ডার থেকে সিঙ্ক করা এক্সক্লুসিভ ${category} পণ্য।`,
          craftNote: 'অর্ডার করতে হোয়াটসঅ্যাপ বাটনে ক্লিক করে বিস্তারিত ও ডেলিভারি নিশ্চিত করুন।',
          variantLabel: defaults.label,
          variants: defaults.variants,
        });
      });
    }
  }

  // Also check direct images inside rootFolderId (if user uploaded directly into one folder)
  if (syncedProducts.length === 0) {
    const directImages = await fetchDriveImagesInFolder(accessToken, rootFolderId);
    directImages.forEach((file, idx) => {
      const category = normalizeCategoryName(file.name);
      const defaults = CATEGORY_DEFAULT_VARIANTS[category];
      const { name, price } = parseDriveFilename(file.name, category);
      syncedProducts.push({
        id: `drive-${file.id}`,
        name,
        category,
        material: 'গুগল ড্রাইভ কালেকশন',
        price,
        image: `https://lh3.googleusercontent.com/d/${file.id}=w1000`,
        driveFileId: file.id,
        source: 'drive',
        featured: idx < 3,
        availability: 'স্টকে আছে',
        description: `গুগল ড্রাইভ থেকে সরাসরি সংযুক্ত ${category} ডিজাইন।`,
        craftNote: 'ছবি আপলোডের সাথে সাথে অটো সিঙ্ক সিস্টেমে যুক্ত হয়েছে।',
        variantLabel: defaults.label,
        variants: defaults.variants,
      });
    });
  }

  if (syncedProducts.length === 0) {
    throw new Error(
      'এই ফোল্ডারে বা এর ক্যাটাগরি সাব-ফোল্ডারগুলোতে কোনো ছবি পাওয়া যায়নি। দয়া করে গহনা, ড্রেস, বেবি ড্রেস, হিজাব বা শাড়ি নামে ফোল্ডারে ছবি রাখুন।'
    );
  }

  return syncedProducts;
}

export async function fetchDriveImageBlobUrl(
  accessToken: string,
  fileId: string
): Promise<string> {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error('Image fetch failed');
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

export async function fetchSpreadsheetMeta(
  accessToken: string,
  sheetInput: string
): Promise<SpreadsheetMeta> {
  const spreadsheetId = extractSpreadsheetId(sheetInput);
  if (!spreadsheetId) {
    throw new Error('সঠিক গুগল শীট আইডি বা লিংক দিন।');
  }
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=properties.title,sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error('গুগল শীটটি পাওয়া যায়নি বা আপনার দেখার অনুমতি নেই।');
  }
  const data = (await res.json()) as {
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  };

  const tabs = (data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  return {
    spreadsheetId,
    title: data.properties?.title ?? 'LavelRuhh Sheet',
    tabs,
  };
}

function rowsToProducts(rows: string[][], sourceLabel: 'sheet'): Product[] {
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());

  const findCol = (keywords: string[]) =>
    headers.findIndex((h) => keywords.some((kw) => h.includes(kw)));

  const idxCat = findCol(['category', 'ক্যাটাগরি', 'cat', 'ধরন']);
  const idxName = findCol(['name', 'title', 'নাম', 'product', 'পণ্য']);
  const idxPrice = findCol(['price', 'মূল্য', 'দাম', 'taka', 'bdt']);
  const idxMaterial = findCol(['material', 'উপাদান', 'fabric', 'কাপড়']);
  const idxDesc = findCol(['desc', 'বিবরণ', 'details']);
  const idxVariants = findCol(['variant', 'size', 'সাইজ', 'মাপ', 'রং']);
  const idxImage = findCol(['image', 'photo', 'ছবি', 'drive', 'link', 'url']);

  const products: Product[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.every((cell) => !cell?.trim())) continue;

    const rawCat = idxCat >= 0 ? row[idxCat] ?? '' : '';
    const rawName = idxName >= 0 ? row[idxName] ?? '' : row[1] ?? row[0] ?? '';
    if (!rawName.trim()) continue;

    const category = normalizeCategoryName(rawCat || rawName);
    const defaults = CATEGORY_DEFAULT_VARIANTS[category];

    const rawPriceStr = (idxPrice >= 0 ? row[idxPrice] ?? '' : '').replace(/[^\d.]/g, '');
    const parsedPrice = Number(rawPriceStr);
    const price =
      Number.isFinite(parsedPrice) && parsedPrice > 0
        ? parsedPrice
        : CATEGORY_DEFAULT_PRICES[category];

    const rawImage = idxImage >= 0 ? row[idxImage] ?? '' : '';
    const resolvedImg = resolveProductImageUrl(rawImage);

    const rawVariants = idxVariants >= 0 ? row[idxVariants] ?? '' : '';
    const variants = rawVariants.trim()
      ? rawVariants
          .split(/[,|/]/)
          .map((v) => v.trim())
          .filter(Boolean)
      : defaults.variants;

    products.push({
      id: `sheet-row-${i}-${resolvedImg.driveFileId ?? rawName.slice(0, 12)}`,
      name: rawName.trim(),
      category,
      material: (idxMaterial >= 0 && row[idxMaterial]?.trim()) || 'গুগল শীট সিঙ্কড কালেকশন',
      price,
      image: resolvedImg.url || undefined,
      driveFileId: resolvedImg.driveFileId,
      source: sourceLabel,
      featured: i <= 6,
      availability: 'স্টকে আছে',
      description:
        (idxDesc >= 0 && row[idxDesc]?.trim()) ||
        `LavelRuhh ${category} কালেকশনের এক্সক্লুসিভ পণ্য।`,
      craftNote: 'গুগল শীট ও ড্রাইভ থেকে সরাসরি হালনাগাদ করা হয়েছে।',
      variantLabel: defaults.label,
      variants,
    });
  }

  return products;
}

export async function syncFromGoogleSheet(
  accessToken: string,
  sheetInput: string,
  tabName?: string
): Promise<{ products: Product[]; usedTab: string; title: string }> {
  const meta = await fetchSpreadsheetMeta(accessToken, sheetInput);
  const chosenTab = tabName && meta.tabs.includes(tabName) ? tabName : meta.tabs[0];
  if (!chosenTab) {
    throw new Error('স্প্রেডশিটে কোনো ট্যাব পাওয়া যায়নি।');
  }

  const range = encodeURIComponent(`'${chosenTab}'!A1:J200`);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${meta.spreadsheetId}/values/${range}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error('গুগল শীট থেকে ডেটা পড়া যায়নি।');
  }

  const data = (await res.json()) as { values?: string[][] };
  const products = rowsToProducts(data.values ?? [], 'sheet');

  if (products.length === 0) {
    throw new Error('গুগল শীটে কোনো পণ্যের সারি পাওয়া যায়নি। কলাম হেডার যাচাই করুন।');
  }

  return { products, usedTab: chosenTab, title: meta.title };
}

function parseCsvLine(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

export async function syncFromPublicSheetUrl(urlInput: string): Promise<Product[]> {
  const trimmed = urlInput.trim();
  if (!trimmed) {
    throw new Error('পাবলিক গুগল শীট লিংক দিন।');
  }

  let csvUrl = trimmed;
  const sheetId = extractSpreadsheetId(trimmed);
  if (sheetId && !trimmed.includes('output=csv') && !trimmed.includes('tqx=out:csv')) {
    csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv`;
  }

  const res = await fetch(csvUrl);
  if (!res.ok) {
    throw new Error('পাবলিক শীট লিংক থেকে ডেটা আনা যায়নি। শীটটি "Anyone with the link" হিসেবে শেয়ার করা আছে কি না দেখুন।');
  }
  const csvText = await res.text();
  const rows = parseCsvLine(csvText);
  const products = rowsToProducts(rows, 'sheet');

  if (products.length === 0) {
    throw new Error('পাবলিক গুগল শীটে কোনো বৈধ পণ্য পাওয়া যায়নি।');
  }

  return products;
}
