import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { Layout } from '../components/Layout';
import { MemberSearchSection } from '../components/MemberSearchSection';
import { useApp } from '../context/AppContext';
import type { Member } from '../types';
import { calculateAge } from '../utils/arabic';

export const SearchPage: React.FC = () => {
  const { isAdmin, recordPayment, settings } = useApp();
  const navigate = useNavigate();
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const handleQuickPay = (member: Member) => {
    if (!isAdmin) return;
    const nowMonth = new Date().toISOString().slice(0, 7);
    recordPayment({
      memberIds: [member.id],
      month: nowMonth,
      amount: settings.monthlyFee,
      method: member.paymentMethod,
    });
  };

  return (
    <Layout title="البحث عن الأعضاء">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading font-extrabold text-[22px] md:text-[28px]">
              كشف والبحث عن الأعضاء
            </h1>
            <p className="text-sm text-[#4B5C78] dark:text-white/75">
              بحث فوري بالاسم أو الوظيفة أو الرقم القومي مع فلاتر متكاملة
            </p>
          </div>
          {isAdmin && (
            <button onClick={() => navigate('/admin/members')} className="btn-primary">
              إدارة وتعديل الأعضاء
            </button>
          )}
        </div>

        <MemberSearchSection
          onSelectMember={(m) => setSelectedMember(m)}
          onQuickPay={handleQuickPay}
          onAddNewMember={() => navigate('/admin/members')}
        />
      </div>

      {/* Member Quick Profile Modal (Masked NID Only) */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#0D2240] rounded-3xl max-w-lg w-full border-2 border-[#D4AF37] shadow-2xl overflow-hidden">
            <div className="bg-[#071326] text-white px-5 py-4 flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg text-[#D4AF37]">ملف العضو</h2>
              <button
                onClick={() => setSelectedMember(null)}
                aria-label="إغلاق"
                className="p-2 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-base">
              <p>
                <span className="text-[#4B5C78] dark:text-white/70">الاسم: </span>
                <strong>{selectedMember.name}</strong>
              </p>
              <p>
                <span className="text-[#4B5C78] dark:text-white/70">الوظيفة: </span>
                <strong>{selectedMember.jobTitle}</strong>
              </p>
              <p>
                <span className="text-[#4B5C78] dark:text-white/70">نوع العضوية: </span>
                <strong>{selectedMember.membershipType}</strong>
              </p>
              <p>
                <span className="text-[#4B5C78] dark:text-white/70">المصدر: </span>
                <strong>{selectedMember.source}</strong>
              </p>
              <p>
                <span className="text-[#4B5C78] dark:text-white/70">الرقم القومي: </span>
                <strong className="font-mono dir-ltr inline-block">
                  {selectedMember.nidMasked}
                </strong>
              </p>
              <p>
                <span className="text-[#4B5C78] dark:text-white/70">تاريخ الميلاد: </span>
                <strong>
                  {selectedMember.birthDate}{' '}
                  {calculateAge(selectedMember.birthDate) !== null
                    ? `(${calculateAge(selectedMember.birthDate)} سنة)`
                    : ''}
                </strong>
              </p>
              <p>
                <span className="text-[#4B5C78] dark:text-white/70">حالة السداد: </span>
                <strong>{selectedMember.paymentStatus}</strong>
              </p>
              <p>
                <span className="text-[#4B5C78] dark:text-white/70">طريقة الدفع: </span>
                <strong>{selectedMember.paymentMethod}</strong>
              </p>
              {isAdmin && selectedMember.needsReview && (
                <p className="p-3 rounded-xl bg-[#FEE2E2] text-[#DC2626] font-bold text-sm">
                  يحتاج مراجعة: {selectedMember.reviewReason}
                </p>
              )}
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setSelectedMember(null)} className="btn-primary flex-1">
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
