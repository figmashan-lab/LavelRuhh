import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  FolderSync,
  RefreshCw,
  RotateCcw,
  Sheet,
  Smartphone,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { Product, StoreConfig } from '../types/store';
import {
  getWorkspaceAccessToken,
  signInWithGoogleWorkspace,
  signOutWorkspace,
} from '../services/firebaseAuth';
import {
  fetchDriveFolders,
  fetchSpreadsheetMeta,
  syncFromDriveFolderTree,
  syncFromGoogleSheet,
  syncFromPublicSheetUrl,
  type DriveFolderItem,
  type SpreadsheetMeta,
} from '../services/googleWorkspace';

interface WorkspaceSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: StoreConfig;
  onUpdateConfig: (next: Partial<StoreConfig>) => void;
  onApplySyncedProducts: (products: Product[], sourceLabel: string, mergeWithDefault: boolean) => void;
  onResetToDefaultCatalog: () => void;
  user: User | null;
  hasAccessToken: boolean;
  onAuthChange: (user: User | null, hasToken: boolean) => void;
}

const SAMPLE_SHEET_TSV = `Category\tName\tPrice\tMaterial\tDescription\tVariants\tImage
গহনা\tরয়েল কুন্দন নেকলেস সেট\t7200\t২২ ক্যারেট গোল্ড প্লেটেড\tব্রাইডাল কুন্দন ও মুক্তার সেট\tঅ্যান্টিক গোল্ড, রোজ গোল্ড\thttps://drive.google.com/file/d/YOUR_FILE_ID/view
শাড়ি\tতসর সিল্ক জামদানি শাড়ি\t13500\tহ্যান্ডলুম সিল্ক\tঐতিহ্যবাহী ঢাকাই জামদানি\t৫.৫ মিটার + ব্লাউজ পিস\thttps://drive.google.com/file/d/YOUR_FILE_ID/view`;

export function WorkspaceSyncModal({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
  onApplySyncedProducts,
  onResetToDefaultCatalog,
  user,
  hasAccessToken,
  onAuthChange,
}: WorkspaceSyncModalProps) {
  const [activeTab, setActiveTab] = useState<'drive' | 'sheet' | 'whatsapp'>('drive');
  const [whatsappInput, setWhatsappInput] = useState(config.whatsappNumber);
  const [driveFolderInput, setDriveFolderInput] = useState(config.driveRootFolderId);
  const [sheetInput, setSheetInput] = useState(config.sheetId);
  const [publicSheetInput, setPublicSheetInput] = useState(config.publicSheetUrl);
  const [mergeMode, setMergeMode] = useState(true);

  const [driveFolders, setDriveFolders] = useState<DriveFolderItem[]>([]);
  const [sheetMeta, setSheetMeta] = useState<SpreadsheetMeta | null>(null);
  const [selectedSheetTab, setSelectedSheetTab] = useState(config.sheetTabName);

  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  useEffect(() => {
    setWhatsappInput(config.whatsappNumber);
    setDriveFolderInput(config.driveRootFolderId);
    setSheetInput(config.sheetId);
    setPublicSheetInput(config.publicSheetUrl);
    setSelectedSheetTab(config.sheetTabName);
  }, [config]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setStatusMessage('');
    setIsLoading(true);
    try {
      const res = await signInWithGoogleWorkspace();
      onAuthChange(res.user, true);
      setStatusMessage(`${res.user.displayName ?? res.user.email} হিসেবে গুগল অ্যাকাউন্ট সংযুক্ত হয়েছে।`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'গুগল সাইন-ইন সম্পন্ন করা যায়নি।'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOutWorkspace();
    onAuthChange(null, false);
    setDriveFolders([]);
    setSheetMeta(null);
    setStatusMessage('গুগল অ্যাকাউন্ট থেকে সাইন আউট করা হয়েছে।');
  };

  const handleLoadFolders = async () => {
    const token = getWorkspaceAccessToken();
    if (!token) {
      setErrorMessage('প্রথমে গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      const folders = await fetchDriveFolders(token);
      setDriveFolders(folders);
      if (folders.length === 0) {
        setStatusMessage('আপনার ড্রাইভে কোনো ফোল্ডার পাওয়া যায়নি।');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'ফোল্ডার লোড করা যায়নি।');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncDrive = async () => {
    const token = getWorkspaceAccessToken();
    if (!token) {
      setErrorMessage('ড্রাইভ থেকে ছবি আনতে প্রথমে গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const products = await syncFromDriveFolderTree(token, driveFolderInput);
      onUpdateConfig({
        driveRootFolderId: driveFolderInput.trim(),
        lastSyncedAt: new Date().toLocaleTimeString('bn-BD'),
        syncSourceLabel: `গুগল ড্রাইভ (${products.length} টি পণ্য)`,
      });
      onApplySyncedProducts(products, 'Google Drive', mergeMode);
      setStatusMessage(`সফলভাবে গুগল ড্রাইভ থেকে ${products.length} টি পণ্যের ছবি সিঙ্ক হয়েছে!`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'ড্রাইভ সিঙ্ক ব্যর্থ হয়েছে।');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadSheetTabs = async () => {
    const token = getWorkspaceAccessToken();
    if (!token) {
      setErrorMessage('প্রথমে গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      const meta = await fetchSpreadsheetMeta(token, sheetInput);
      setSheetMeta(meta);
      if (meta.tabs[0]) {
        setSelectedSheetTab(meta.tabs[0]);
      }
      setStatusMessage(`"${meta.title}" শীটের ট্যাবগুলো পাওয়া গেছে।`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'শীটের তথ্য পাওয়া যায়নি।');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncAuthSheet = async () => {
    const token = getWorkspaceAccessToken();
    if (!token) {
      setErrorMessage('গুগল শীট সিঙ্ক করতে প্রথমে গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const result = await syncFromGoogleSheet(token, sheetInput, selectedSheetTab);
      onUpdateConfig({
        sheetId: sheetInput.trim(),
        sheetTabName: result.usedTab,
        lastSyncedAt: new Date().toLocaleTimeString('bn-BD'),
        syncSourceLabel: `গুগল শীট: ${result.title} (${result.products.length} টি পণ্য)`,
      });
      onApplySyncedProducts(result.products, 'Google Sheets', mergeMode);
      setStatusMessage(
        `"${result.title}" (${result.usedTab}) থেকে ${result.products.length} টি পণ্য সফলভাবে যুক্ত হয়েছে!`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'গুগল শীট সিঙ্ক ব্যর্থ হয়েছে।');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncPublicSheet = async () => {
    setIsLoading(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const products = await syncFromPublicSheetUrl(publicSheetInput);
      onUpdateConfig({
        publicSheetUrl: publicSheetInput.trim(),
        lastSyncedAt: new Date().toLocaleTimeString('bn-BD'),
        syncSourceLabel: `পাবলিক শীট (${products.length} টি পণ্য)`,
      });
      onApplySyncedProducts(products, 'Public Google Sheet', mergeMode);
      setStatusMessage(`পাবলিক গুগল শীট থেকে ${products.length} টি পণ্য অটো-সিঙ্ক হয়েছে!`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'পাবলিক শীট সিঙ্ক করা যায়নি।');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveWhatsApp = () => {
    onUpdateConfig({ whatsappNumber: whatsappInput.trim() || '+8801711000000' });
    setErrorMessage('');
    setStatusMessage('হোয়াটসঅ্যাপ অর্ডার নম্বর সংরক্ষিত হয়েছে।');
  };

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_SHEET_TSV);
      setCopiedTemplate(true);
      window.setTimeout(() => setCopiedTemplate(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="গুগল ড্রাইভ, শীট ও হোয়াটসঅ্যাপ সেটআপ"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FAF8F5] border border-[#E5DFD7] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-5 bg-white border-b border-[#E5DFD7] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#9A7B4F] mb-0.5">স্টোর অটোমেশন সেটআপ</p>
            <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
              গুগল ড্রাইভ, শীট সিঙ্ক ও হোয়াটসঅ্যাপ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md text-[#6B6560] hover:bg-[#F3EFEA] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Google Sign-In Status Bar */}
          <div className="p-4 bg-white border border-[#E5DFD7] rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#1C1917]">
                {user && hasAccessToken
                  ? `সংযুক্ত: ${user.displayName ?? user.email}`
                  : 'গুগল ড্রাইভ ও শীটের সাথে সংযুক্ত করুন'}
              </p>
              <p className="text-xs text-[#6B6560] mt-0.5">
                {user && hasAccessToken
                  ? 'আপনি এখন ড্রাইভ ফোল্ডার ও প্রাইভেট গুগল শীট থেকে সরাসরি ছবি এবং পণ্য সিঙ্ক করতে পারবেন।'
                  : 'আপনার ড্রাইভ ফোল্ডার বা শীট থেকে স্বয়ংক্রিয়ভাবে পণ্য ও ছবি আনতে গুগল দিয়ে সাইন-ইন করুন।'}
              </p>
            </div>

            {user && hasAccessToken ? (
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 min-h-[40px] text-xs font-medium text-[#6B6560] border border-[#E5DFD7] hover:border-[#6E2535] hover:text-[#6E2535] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                সাইন আউট
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="gsi-material-button shrink-0"
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">Sign in with Google</span>
                </div>
              </button>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-[#F3EFEA] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('drive')}
              className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'drive'
                  ? 'bg-[#6E2535] text-white'
                  : 'text-[#6B6560] hover:text-[#1C1917]'
              }`}
            >
              <FolderSync className="w-4 h-4" />
              <span>গুগল ড্রাইভ ফোল্ডার</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sheet')}
              className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'sheet'
                  ? 'bg-[#6E2535] text-white'
                  : 'text-[#6B6560] hover:text-[#1C1917]'
              }`}
            >
              <Sheet className="w-4 h-4" />
              <span>গুগল শীট সিঙ্ক</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('whatsapp')}
              className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'whatsapp'
                  ? 'bg-[#6E2535] text-white'
                  : 'text-[#6B6560] hover:text-[#1C1917]'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>হোয়াটসঅ্যাপ ও অটো-সিঙ্ক</span>
            </button>
          </div>

          {/* Feedback Banners */}
          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 bg-[#6E2535]/10 border border-[#6E2535]/30 rounded-md text-xs text-[#6E2535] font-medium"
            >
              {errorMessage}
            </div>
          )}
          {statusMessage && (
            <div className="p-3.5 bg-[#F3EFEA] border border-[#9A7B4F]/40 rounded-md text-xs text-[#1C1917] flex items-center gap-2">
              <Check className="w-4 h-4 text-[#6E2535] shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Tab 1: Google Drive Category Folder Auto-Sync */}
          {activeTab === 'drive' && (
            <div className="space-y-4 bg-white border border-[#E5DFD7] rounded-lg p-5">
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917] mb-1">
                  ক্যাটাগরি ফোল্ডার অনুযায়ী ড্রাইভ থেকে অটো ছবি সিঙ্ক
                </h3>
                <p className="text-xs leading-relaxed text-[#6B6560]">
                  আপনার গুগল ড্রাইভে একটি মূল ফোল্ডার তৈরি করে ভেতরে{' '}
                  <strong className="text-[#1C1917]">
                    গহনা (Jewellery), ড্রেস (Dress), বেবি ড্রেস (Baby Dress), হিজাব (Hijab), শাড়ি (Shari)
                  </strong>{' '}
                  নামে সাব-ফোল্ডার রাখুন। ছবির নামে দাম লিখতে পারেন (যেমন:{' '}
                  <span className="font-mono text-[11px]">Kundan_Choker__6850.jpg</span>)।
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={driveFolderInput}
                  onChange={(e) => setDriveFolderInput(e.target.value)}
                  placeholder="গুগল ড্রাইভ ফোল্ডার লিংক অথবা Folder ID দিন"
                  className="flex-1 h-10 px-3 text-sm bg-[#FAF8F5] border border-[#E5DFD7] rounded-md text-[#1C1917] focus:outline-none focus:border-[#6E2535]"
                />
                <button
                  type="button"
                  onClick={handleLoadFolders}
                  disabled={isLoading || !hasAccessToken}
                  className="px-4 h-10 text-xs font-medium bg-[#F3EFEA] hover:bg-[#EAE3D8] text-[#1C1917] rounded-md whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  ফোল্ডার বাছাই করুন
                </button>
              </div>

              {driveFolders.length > 0 && (
                <div className="p-3 bg-[#FAF8F5] border border-[#E5DFD7] rounded-md space-y-2">
                  <p className="text-xs font-medium text-[#6B6560]">
                    আপনার ড্রাইভের সাম্প্রতিক ফোল্ডার (ক্লিক করে সিলেক্ট করুন):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {driveFolders.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setDriveFolderInput(f.id)}
                        className={`px-3 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                          driveFolderInput === f.id
                            ? 'bg-[#6E2535] text-white border-[#6E2535]'
                            : 'bg-white text-[#1C1917] border-[#E5DFD7] hover:border-[#6E2535]'
                        }`}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <label className="inline-flex items-center gap-2 text-xs text-[#6B6560] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mergeMode}
                    onChange={(e) => setMergeMode(e.target.checked)}
                    className="accent-[#6E2535]"
                  />
                  <span>স্টোরের ডিফল্ট কালেকশনের সাথে নতুন ছবি যুক্ত করুন</span>
                </label>

                <button
                  type="button"
                  onClick={handleSyncDrive}
                  disabled={isLoading || !driveFolderInput.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-xs font-medium bg-[#6E2535] hover:bg-[#561B28] text-white rounded-md cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>ড্রাইভ থেকে এখনই সিঙ্ক করুন</span>
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Google Sheets Sync */}
          {activeTab === 'sheet' && (
            <div className="space-y-5 bg-white border border-[#E5DFD7] rounded-lg p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#1C1917] mb-1">
                    গুগল শীট থেকে পণ্য ও ড্রাইভ ছবির লিংক অটো-সিঙ্ক
                  </h3>
                  <p className="text-xs leading-relaxed text-[#6B6560]">
                    শীটে কলাম রাখুন:{' '}
                    <span className="font-medium text-[#1C1917]">
                      Category, Name, Price, Material, Description, Variants, Image
                    </span>{' '}
                    — Image কলামে গুগল ড্রাইভ শেয়ার লিংক দিলেই ছবি অটো দেখাবে।
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyTemplate}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E5DFD7] rounded-md text-[#1C1917] hover:border-[#6E2535] shrink-0 cursor-pointer"
                >
                  {copiedTemplate ? <Check className="w-3.5 h-3.5 text-[#6E2535]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTemplate ? 'কপি হয়েছে' : 'টেমপ্লেট কপি'}</span>
                </button>
              </div>

              {/* Authenticated Private Sheet Sync */}
              <div className="space-y-3 pt-2 border-t border-[#E5DFD7]">
                <p className="text-xs font-semibold text-[#1C1917]">
                  পদ্ধতি ১: আপনার গুগল অ্যাকাউন্ট দিয়ে প্রাইভেট শীট সিঙ্ক
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={sheetInput}
                    onChange={(e) => setSheetInput(e.target.value)}
                    placeholder="Google Sheet URL অথবা Spreadsheet ID দিন"
                    className="flex-1 h-10 px-3 text-sm bg-[#FAF8F5] border border-[#E5DFD7] rounded-md text-[#1C1917] focus:outline-none focus:border-[#6E2535]"
                  />
                  <button
                    type="button"
                    onClick={handleLoadSheetTabs}
                    disabled={isLoading || !hasAccessToken || !sheetInput.trim()}
                    className="px-4 h-10 text-xs font-medium bg-[#F3EFEA] hover:bg-[#EAE3D8] text-[#1C1917] rounded-md whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    ট্যাব খুঁজুন
                  </button>
                </div>

                {sheetMeta && sheetMeta.tabs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#6B6560]">ট্যাব নির্বাচন করুন:</span>
                    {sheetMeta.tabs.map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setSelectedSheetTab(tab)}
                        className={`px-3 py-1 text-xs rounded-md border cursor-pointer ${
                          selectedSheetTab === tab
                            ? 'bg-[#6E2535] text-white border-[#6E2535]'
                            : 'bg-[#FAF8F5] text-[#1C1917] border-[#E5DFD7]'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSyncAuthSheet}
                    disabled={isLoading || !hasAccessToken || !sheetInput.trim()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] text-xs font-medium bg-[#6E2535] hover:bg-[#561B28] text-white rounded-md cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>শীট থেকে পণ্য আনুন</span>
                  </button>
                </div>
              </div>

              {/* Public Published Sheet URL (No Login Required for Visitors) */}
              <div className="space-y-3 pt-4 border-t border-[#E5DFD7]">
                <p className="text-xs font-semibold text-[#1C1917]">
                  পদ্ধতি ২: পাবলিক গুগল শীট লিংক (ভিজিটরদের জন্য অটো লোড)
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="url"
                    value={publicSheetInput}
                    onChange={(e) => setPublicSheetInput(e.target.value)}
                    placeholder="Anyone with link বা Published CSV Google Sheet URL দিন"
                    className="flex-1 h-10 px-3 text-sm bg-[#FAF8F5] border border-[#E5DFD7] rounded-md text-[#1C1917] focus:outline-none focus:border-[#6E2535]"
                  />
                  <button
                    type="button"
                    onClick={handleSyncPublicSheet}
                    disabled={isLoading || !publicSheetInput.trim()}
                    className="px-4 h-10 text-xs font-medium bg-[#1C1917] hover:bg-[#6E2535] text-white rounded-md whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    পাবলিক শীট সিঙ্ক
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: WhatsApp & Auto-Refresh */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-5 bg-white border border-[#E5DFD7] rounded-lg p-5">
              <div>
                <h3 className="text-sm font-semibold text-[#1C1917] mb-1">
                  অর্ডার গ্রহণের হোয়াটসঅ্যাপ নম্বর
                </h3>
                <p className="text-xs text-[#6B6560] mb-3">
                  গ্রাহক কোনো পণ্যের "হোয়াটসঅ্যাপে অর্ডার করুন" বাটনে ক্লিক করলে পণ্যের নাম, সাইজ, দাম ও
                  ড্রাইভ লিংকসহ মেসেজ এই নম্বরে চলে যাবে।
                </p>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="tel"
                    value={whatsappInput}
                    onChange={(e) => setWhatsappInput(e.target.value)}
                    placeholder="+8801711000000"
                    className="flex-1 h-10 px-3 text-sm bg-[#FAF8F5] border border-[#E5DFD7] rounded-md text-[#1C1917] tabular-nums focus:outline-none focus:border-[#6E2535]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveWhatsApp}
                    className="px-5 h-10 text-xs font-medium bg-[#6E2535] hover:bg-[#561B28] text-white rounded-md whitespace-nowrap cursor-pointer"
                  >
                    নম্বর সংরক্ষণ করুন
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E5DFD7]">
                <label className="block text-sm font-semibold text-[#1C1917] mb-1">
                  স্বয়ংক্রিয় রিফ্রেশ সময় (Auto-Sync Interval)
                </label>
                <p className="text-xs text-[#6B6560] mb-3">
                  সক্রিয় থাকলে নির্ধারিত সময় পরপর ড্রাইভ বা শীট থেকে নতুন আপলোড করা পণ্য অটো আপডেট হবে।
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'ম্যানুয়াল (অফ)', value: 0 },
                    { label: 'প্রতি ১ মিনিটে অটো-সিঙ্ক', value: 1 },
                    { label: 'প্রতি ৫ মিনিটে অটো-সিঙ্ক', value: 5 },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdateConfig({ autoSyncMinutes: opt.value })}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md border cursor-pointer ${
                        config.autoSyncMinutes === opt.value
                          ? 'bg-[#6E2535] text-white border-[#6E2535]'
                          : 'bg-[#FAF8F5] text-[#1C1917] border-[#E5DFD7]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer Status & Reset */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-[#6B6560]">
            <div>
              {config.syncSourceLabel ? (
                <span>
                  সর্বশেষ সিঙ্ক: <strong className="text-[#1C1917]">{config.syncSourceLabel}</strong>{' '}
                  {config.lastSyncedAt ? `(${config.lastSyncedAt})` : ''}
                </span>
              ) : (
                <span>বর্তমানে LavelRuhh ডিফল্ট বুটিক কালেকশন প্রদর্শিত হচ্ছে।</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onResetToDefaultCatalog();
                setStatusMessage('ডিফল্ট LavelRuhh কালেকশন ফিরিয়ে আনা হয়েছে।');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E2535] hover:underline underline-offset-4 cursor-pointer w-fit"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ডিফল্ট কালেকশন রিসেট</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
