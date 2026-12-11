import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastBanner: React.FC = () => {
  const { toast, clearToast } = useApp();
  if (!toast) return null;

  const palette =
    toast.type === 'success'
      ? 'bg-[#DCFCE7] text-[#15803D] border-[#15803D]/30'
      : toast.type === 'error'
      ? 'bg-[#FEE2E2] text-[#DC2626] border-[#DC2626]/30'
      : 'bg-[#FEF3C7] text-[#9C7216] border-[#D4AF37]/40';

  const Icon =
    toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? AlertCircle : Info;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:w-96 z-50 no-print">
      <div
        role="status"
        className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border shadow-lg ${palette}`}
      >
        <div className="flex items-center gap-2.5 font-bold text-base">
          <Icon className="w-5 h-5 shrink-0" />
          <span>{toast.message}</span>
        </div>
        <button
          onClick={clearToast}
          aria-label="إغلاق التنبيه"
          className="p-1 rounded-lg hover:bg-black/5"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
