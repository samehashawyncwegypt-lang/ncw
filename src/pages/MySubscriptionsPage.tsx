import React, { useState } from 'react';
import { Eye, FileText, Receipt } from 'lucide-react';
import { Layout } from '../components/Layout';
import { ReceiptModal } from '../components/ReceiptModal';
import { useApp } from '../context/AppContext';
import type { PaymentRecord } from '../types';
import { formatArabicDateTime, formatCurrencyEGP } from '../utils/arabic';

export const MySubscriptionsPage: React.FC = () => {
  const { currentMember, isAdmin, payments, settings } = useApp();
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);

  const memberPayments = currentMember
    ? payments.filter((p) => p.memberId === currentMember.id)
    : isAdmin
    ? payments
    : [];

  return (
    <Layout title="اشتراكاتي وسجل السداد">
      <div className="space-y-6">
        {/* Subscription Summary */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 dark:border-[#D4AF37]/30 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-heading font-extrabold text-[22px] md:text-[26px]">
                بيانات الاشتراك الشهري
              </h1>
              <p className="text-sm text-[#4B5C78] dark:text-white/75">
                طبقًا للمادة (17) من لائحة النظام الأساسي المعتمدة للجمعية
              </p>
            </div>
            <span className="px-4 py-2 rounded-2xl bg-[#FEF3C7] text-[#9C7216] font-extrabold text-lg">
              {formatCurrencyEGP(settings.monthlyFee)} / شهريًا
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326]">
              <span className="text-xs text-[#4B5C78] dark:text-white/70 block">الاشتراك السنوي</span>
              <strong className="text-lg">{formatCurrencyEGP(settings.monthlyFee * 12)}</strong>
            </div>
            <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326]">
              <span className="text-xs text-[#4B5C78] dark:text-white/70 block">طريقة السداد</span>
              <strong className="text-lg">
                {currentMember?.paymentMethod || 'خصم من الراتب / دفع يدوي'}
              </strong>
            </div>
            <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326]">
              <span className="text-xs text-[#4B5C78] dark:text-white/70 block">حالة السداد الحالية</span>
              <strong className="text-lg">
                {currentMember?.paymentStatus || 'حساب إدارة'}
              </strong>
            </div>
          </div>
        </div>

        {/* Receipts List */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 dark:border-[#D4AF37]/30 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Receipt className="w-6 h-6 text-[#C99A2E]" />
            <h2 className="font-heading font-extrabold text-xl">
              سجل الإيصالات ({memberPayments.length})
            </h2>
          </div>

          {memberPayments.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] space-y-2">
              <FileText className="w-10 h-10 mx-auto text-[#C99A2E]" />
              <p className="font-bold text-lg">لا توجد إيصالات سداد مسجلة حتى الآن</p>
              <p className="text-sm text-[#4B5C78] dark:text-white/75">
                تظهر هنا جميع إيصالات السداد المسجلة من إدارة الجمعية مع إمكانية عرضها وطباعتها بدون الرقم القومي.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {memberPayments.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/10 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <strong className="text-base">{p.memberName}</strong>
                      {p.cancelled && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FEE2E2] text-[#DC2626]">
                          ملغي
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#4B5C78] dark:text-white/75">
                      الشهر: <strong>{p.month}</strong> • المبلغ:{' '}
                      <strong>{formatCurrencyEGP(p.amount)}</strong> • {formatArabicDateTime(p.paidAt)}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedReceipt(p)}
                    className="btn-primary"
                  >
                    <Eye className="w-5 h-5 text-[#D4AF37]" />
                    <span>عرض / طباعة الإيصال</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ReceiptModal receipt={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
    </Layout>
  );
};
