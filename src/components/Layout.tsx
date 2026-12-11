import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatArabicDateTime } from '../utils/arabic';
import { ShieldLogo } from './ShieldLogo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const Layout: React.FC<{ title?: string; children: React.ReactNode }> = ({
  title,
  children,
}) => {
  const { session, isAdmin, settings, updateSettings, logout, isOnline } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const isHome = location.pathname === '/' || location.pathname === '';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FC] dark:bg-[#071326] text-[#0B1B33] dark:text-[#F6F8FC]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#071326] text-white border-b-2 border-[#D4AF37]/60 shadow-md no-print">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {!isHome && (
              <button
                onClick={() => navigate('/')}
                className="min-h-[48px] px-3 rounded-xl bg-[#153462] hover:bg-[#0D2240] border border-[#D4AF37]/40 flex items-center gap-1.5 text-sm font-bold"
                aria-label="العودة للشاشة الرئيسية"
              >
                <ArrowRight className="w-5 h-5 text-[#D4AF37]" />
                <span>الرئيسية</span>
              </button>
            )}
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-3 text-right"
            >
              <ShieldLogo size="sm" />
              <div>
                <p className="font-heading font-extrabold text-base md:text-lg leading-tight text-white">
                  جمعية رعاية العاملين بالمجلس القومي للمرأة
                </p>
                <p className="text-xs text-[#D4AF37] font-bold">
                  {title || 'مقيدة برقم 5042 لسنة 2002 — البوابة الرقمية'}
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Offline / Online Badge */}
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                isOnline
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#FEF3C7] text-[#D97706]'
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{isOnline ? 'متصل' : 'وضع أوفلاين'}</span>
            </span>

            {installPrompt && (
              <button
                onClick={handleInstall}
                className="min-h-[44px] px-3 rounded-xl bg-[#D4AF37] text-[#071326] font-bold text-sm flex items-center gap-1.5 hover:bg-[#C99A2E]"
              >
                <Download className="w-4 h-4" />
                <span>تثبيت التطبيق</span>
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className="min-h-[44px] px-3 rounded-xl bg-[#153462] border border-[#D4AF37] text-[#D4AF37] font-bold text-sm flex items-center gap-1.5 hover:bg-[#0D2240]"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>الإدارة</span>
              </button>
            )}

            <button
              onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              aria-label="تبديل الوضع الداكن"
              className="min-h-[44px] w-11 rounded-xl bg-[#0D2240] hover:bg-[#153462] border border-white/15 flex items-center justify-center"
            >
              {settings.darkMode ? (
                <Sun className="w-5 h-5 text-[#D4AF37]" />
              ) : (
                <Moon className="w-5 h-5 text-[#D4AF37]" />
              )}
            </button>

            {session && (
              <button
                onClick={logout}
                aria-label="تسجيل الخروج"
                className="min-h-[44px] px-3 rounded-xl bg-[#DC2626]/20 hover:bg-[#DC2626]/40 text-white border border-[#DC2626]/40 flex items-center gap-1.5 text-sm font-bold"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">خروج</span>
              </button>
            )}
          </div>
        </div>

        {/* Admin Code Bar for Admins only */}
        {isAdmin && (
          <div className="bg-[#0D2240] border-t border-[#D4AF37]/30 px-4 py-1.5 text-xs md:text-sm">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[#FEF3C7]">
              <span>
                مرحبًا <strong>{session?.displayName}</strong> — صلاحية إدارة كاملة مفعّلة
              </span>
              <span className="font-mono font-bold bg-[#071326] px-3 py-0.5 rounded-lg border border-[#D4AF37]/40 text-[#D4AF37]">
                كود الإدارة الحالي: {settings.adminCode}
              </span>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">{children}</main>

      {/* Footer */}
      <footer className="bg-[#071326] text-white/80 border-t border-[#D4AF37]/30 py-4 px-4 text-sm no-print">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-right">
          <p>
            جمعية رعاية العاملين بالمجلس القومي للمرأة • 11 شارع عبد الرازق السنهوري من مكرم عبيد، مدينة نصر، القاهرة • قيد 5042 لسنة 2002
          </p>
          <p className="text-xs text-[#D4AF37] font-bold">
            آخر تحديث: {formatArabicDateTime(settings.lastUpdatedAt)}
          </p>
        </div>
      </footer>
    </div>
  );
};
