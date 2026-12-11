import React from 'react';
import { Printer, X } from 'lucide-react';
import type { PaymentRecord } from '../types';
import { formatArabicDateTime, formatCurrencyEGP } from '../utils/arabic';
import { ShieldLogo } from './ShieldLogo';

interface ReceiptModalProps {
  receipt: PaymentRecord | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ receipt, onClose }) => {
  if (!receipt) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white dark:bg-[#0D2240] rounded-2xl max-w-lg w-full border-2 border-[#D4AF37] shadow-2xl overflow-hidden">
        <div className="bg-[#071326] text-white px-5 py-4 flex items-center justify-between no-print">
          <span className="font-heading font-bold text-lg text-[#D4AF37]">إيصال سداد اشتراك</span>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10"
            aria-label="إغلاق الإيصال"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-[#0B1B33] dark:text-[#F6F8FC]" id="printable-receipt">
          <div className="flex items-center justify-between border-b border-[#D4AF37]/40 pb-4">
            <div className="flex items-center gap-3">
              <ShieldLogo size="sm" />
              <div>
                <h3 className="font-heading font-extrabold text-lg">
                  جمعية رعاية العاملين بالمجلس القومي للمرأة
                </h3>
                <p className="text-xs text-[#4B5C78] dark:text-[#F6F8FC]/70">
                  المشهرة برقم 5042 لسنة 2002 — مدينة نصر، القاهرة
                </p>
              </div>
            </div>
            <div className="text-left">
              <span className="text-xs text-[#4B5C78] dark:text-[#F6F8FC]/70 block">رقم الإيصال</span>
              <span className="font-mono font-bold text-sm text-[#9C7216] dark:text-[#D4AF37]">
                {receipt.receiptNumber}
              </span>
            </div>
          </div>

          {receipt.cancelled && (
            <div className="bg-[#FEE2E2] text-[#DC2626] p-3 rounded-xl font-bold text-sm">
              هذا الإيصال ملغي — السبب: {receipt.cancelReason}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F6F8FC] dark:bg-[#071326] p-4 rounded-xl border border-[#0D2240]/10">
            <div>
              <span className="text-xs text-[#4B5C78] dark:text-[#F6F8FC]/70 block">اسم العضو</span>
              <strong className="text-base">{receipt.memberName}</strong>
            </div>
            <div>
              <span className="text-xs text-[#4B5C78] dark:text-[#F6F8FC]/70 block">الشهر المستحق</span>
              <strong className="text-base">{receipt.month}</strong>
            </div>
            <div>
              <span className="text-xs text-[#4B5C78] dark:text-[#F6F8FC]/70 block">المبلغ المسدد</span>
              <strong className="text-lg text-[#15803D] dark:text-[#4ADE80]">
                {formatCurrencyEGP(receipt.amount)}
              </strong>
            </div>
            <div>
              <span className="text-xs text-[#4B5C78] dark:text-[#F6F8FC]/70 block">طريقة السداد</span>
              <strong className="text-base">{receipt.method}</strong>
            </div>
            <div className="sm:col-span-2">
              <span className="text-xs text-[#4B5C78] dark:text-[#F6F8FC]/70 block">تاريخ التسجيل</span>
              <span className="text-sm font-medium">{formatArabicDateTime(receipt.paidAt)}</span>
            </div>
          </div>

          <p className="text-xs text-[#4B5C78] dark:text-[#F6F8FC]/70 text-center">
            إيصال رسمي صادر إلكترونيًا من بوابة الجمعية — يُحفظ بدون الرقم القومي حفاظًا على الخصوصية.
          </p>
        </div>

        <div className="px-6 pb-6 flex gap-3 no-print">
          <button onClick={() => window.print()} className="btn-gold flex-1">
            <Printer className="w-5 h-5" />
            <span>طباعة / حفظ PDF</span>
          </button>
          <button onClick={onClose} className="btn-outline">
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
