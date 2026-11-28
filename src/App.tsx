import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { DEFAULT_WHATSAPP_NUMBER, PRODUCTS } from './data/catalog';
import type { CartItem, Category, Product, StoreConfig } from './types/store';
import { getWorkspaceAccessToken, initWorkspaceAuth } from './services/firebaseAuth';
import {
  syncFromDriveFolderTree,
  syncFromGoogleSheet,
  syncFromPublicSheetUrl,
} from './services/googleWorkspace';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CollectionSection } from './components/CollectionSection';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { WorkspaceSyncModal } from './components/WorkspaceSyncModal';
import { Footer } from './components/Footer';

const STORAGE_CONFIG_KEY = 'lavelruhh_store_config_v1';
const STORAGE_PRODUCTS_KEY = 'lavelruhh_synced_products_v1';

const DEFAULT_CONFIG: StoreConfig = {
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  driveRootFolderId: '',
  sheetId: '',
  sheetTabName: '',
  publicSheetUrl: '',
  autoSyncMinutes: 0,
  lastSyncedAt: null,
  syncSourceLabel: null,
};

export default function App() {
  const [config, setConfig] = useState<StoreConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (saved) return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
    } catch {
      // Ignore storage error
    }
    return DEFAULT_CONFIG;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PRODUCTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return PRODUCTS;
  });

  const [selectedCategory, setSelectedCategory] = useState<Category>('সব');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSyncOpen, setIsSyncOpen] = useState(false);

  const [workspaceUser, setWorkspaceUser] = useState<User | null>(null);
  const [hasAccessToken, setHasAccessToken] = useState(false);

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (user) => {
        setWorkspaceUser(user);
        setHasAccessToken(true);
      },
      (user) => {
        setWorkspaceUser(user);
        setHasAccessToken(Boolean(getWorkspaceAccessToken()));
      }
    );
    return () => unsubscribe();
  }, []);

  const updateConfig = useCallback((next: Partial<StoreConfig>) => {
    setConfig((prev) => {
      const updated = { ...prev, ...next };
      try {
        localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
      return updated;
    });
  }, []);

  const applySyncedProducts = useCallback(
    (synced: Product[], sourceLabel: string, mergeWithDefault: boolean) => {
      const nextList = mergeWithDefault ? [...synced, ...PRODUCTS] : synced;
      // Deduplicate by id
      const seen = new Set<string>();
      const unique = nextList.filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      setProducts(unique);
      try {
        localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(unique));
      } catch {
        // Ignore storage error
      }
      updateConfig({
        lastSyncedAt: new Date().toLocaleTimeString('bn-BD'),
        syncSourceLabel: `${sourceLabel} (${synced.length} টি পণ্য)`,
      });
    },
    [updateConfig]
  );

  const handleResetToDefault = useCallback(() => {
    setProducts(PRODUCTS);
    try {
      localStorage.removeItem(STORAGE_PRODUCTS_KEY);
    } catch {
      // Ignore storage error
    }
    updateConfig({ lastSyncedAt: null, syncSourceLabel: null });
  }, [updateConfig]);

  // Automatic Background Refresh from Google Drive / Google Sheets if enabled
  useEffect(() => {
    if (!config.autoSyncMinutes || config.autoSyncMinutes <= 0) return;

    const runAutoSync = async () => {
      try {
        const token = getWorkspaceAccessToken();
        if (token && config.driveRootFolderId) {
          const driveProducts = await syncFromDriveFolderTree(token, config.driveRootFolderId);
          applySyncedProducts(driveProducts, 'Google Drive (Auto)', true);
          return;
        }
        if (token && config.sheetId) {
          const res = await syncFromGoogleSheet(
            token,
            config.sheetId,
            config.sheetTabName || undefined
          );
          applySyncedProducts(res.products, 'Google Sheets (Auto)', true);
          return;
        }
        if (config.publicSheetUrl) {
          const csvProducts = await syncFromPublicSheetUrl(config.publicSheetUrl);
          applySyncedProducts(csvProducts, 'Public Sheet (Auto)', true);
        }
      } catch {
        // Silent background check failure; manual sync shows detailed feedback
      }
    };

    const timer = window.setInterval(runAutoSync, config.autoSyncMinutes * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [
    config.autoSyncMinutes,
    config.driveRootFolderId,
    config.sheetId,
    config.sheetTabName,
    config.publicSheetUrl,
    applySyncedProducts,
  ]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigateCategory = (category: Category) => {
    setSelectedCategory(category);
    scrollToSection('collection');
  };

  const handleAddToCart = (product: Product, variant: string, quantity: number) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === variant
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { product, variant, quantity }];
    });
  };

  const handleQuickAdd = (product: Product) => {
    const defaultVariant = product.variants[0] ?? 'স্ট্যান্ডার্ড';
    handleAddToCart(product, defaultVariant, 1);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, variant: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variant: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.variant === variant))
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1917]">
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateCategory={handleNavigateCategory}
      />

      <main className="flex-1">
        <HeroSection
          whatsappNumber={config.whatsappNumber}
          onExploreCollection={() => handleNavigateCategory('সব')}
          onSelectCategory={handleNavigateCategory}
          onOpenSyncModal={() => setIsSyncOpen(true)}
        />

        <CollectionSection
          products={products}
          selectedCategory={selectedCategory}
          whatsappNumber={config.whatsappNumber}
          syncSourceLabel={config.syncSourceLabel}
          onSelectCategory={setSelectedCategory}
          onOpenProduct={setActiveProduct}
          onQuickAdd={handleQuickAdd}
          onOpenSyncModal={() => setIsSyncOpen(true)}
        />

        <CraftsmanshipSection onSelectCategory={handleNavigateCategory} />
      </main>

      <Footer
        whatsappNumber={config.whatsappNumber}
        onSelectCategory={handleNavigateCategory}
        onOpenSyncModal={() => setIsSyncOpen(true)}
      />

      <ProductDetailModal
        product={activeProduct}
        whatsappNumber={config.whatsappNumber}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        whatsappNumber={config.whatsappNumber}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <WorkspaceSyncModal
        isOpen={isSyncOpen}
        onClose={() => setIsSyncOpen(false)}
        config={config}
        onUpdateConfig={updateConfig}
        onApplySyncedProducts={applySyncedProducts}
        onResetToDefaultCatalog={handleResetToDefault}
        user={workspaceUser}
        hasAccessToken={hasAccessToken}
        onAuthChange={(user, hasToken) => {
          setWorkspaceUser(user);
          setHasAccessToken(hasToken);
        }}
      />
    </div>
  );
}
