import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, BadgeCheck, CreditCard, ShieldCheck } from 'lucide-react';
import { Layout } from '../components/Layout';
import { ShieldLogo } from '../components/ShieldLogo';
import { useApp } from '../context/AppContext';
import { calculateAge } from '../utils/arabic';

export const MyCardPage: React.FC = () => {
  const { currentMember, isAdmin, members } = useApp();
  const navigate = useNavigate();

  const member = currentMember || (isAdmin ? members[0] : null);

  if (!member) {
    return (
      <Layout title="بطاقتي">
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-8 text-center border border-[#0D2240]/10 space-y-4">
          <h1 className="font-heading font-extrabold text-2xl">بطاقة العضوية</h1>
          <p className="text-[#4B5C78] dark:text-white/80">
            أنت مسجل حاليًا بحساب إدارة بدون بطاقة عضو مرتبطة. يمكنك عرض بطاقة أي عضو من كشف الأعضاء.
          </p>
          <button onClick={() => navigate('/search')} className="btn-gold mx-auto">
            الانتقال إلى كشف الأعضاء
          </button>
        </div>
      </Layout>
    );
  }

  const age = calculateAge(member.birthDate);
  const membershipBadge =
    member.membershipType === 'عامل'
      ? 'bg-[#DCFCE7] text-[#15803D]'
      : member.membershipType === 'منتسب'
      ? 'bg-[#FEF3C7] text-[#D97706]'
      : 'bg-[#CCFBF1] text-[#0F766E]';

  const paymentBadge =
    member.paymentStatus === 'منتظم'
      ? 'bg-[#DCFCE7] text-[#15803D]'
      : member.paymentStatus === 'متأخر'
      ? 'bg-[#FEE2E2] text-[#DC2626]'
      : 'bg-[#FEF3C7] text-[#9C7216]';

  return (
    <Layout title="بطاقة العضوية الرقمية">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Royal Digital Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#071326] via-[#0D2240] to-[#153462] text-white p-6 md:p-8 border-2 border-[#D4AF37] shadow-2xl space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#D4AF37]/30 pb-4">
            <div className="flex items-center gap-3">
              <ShieldLogo size="sm" />
              <div>
                <h1 className="font-heading font-extrabold text-lg md:text-xl text-white">
                  بطاقة عضوية الجمعية
                </h1>
                <p className="text-xs text-[#D4AF37] font-bold">
                  جمعية رعاية العاملين بالمجلس القومي للمرأة — قيد 5042 لسنة 2002
                </p>
              </div>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-sm font-extrabold ${membershipBadge}`}>
              {member.membershipType}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-xs text-[#D4AF37] font-bold block">الاسم الكامل</span>
              <p className="font-heading font-extrabold text-2xl md:text-3xl">{member.name}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white/10 rounded-2xl p-3.5">
                <span className="text-xs text-[#D4AF37] block">الوظيفة</span>
                <strong className="text-base">{member.jobTitle}</strong>
              </div>
              <div className="bg-white/10 rounded-2xl p-3.5">
                <span className="text-xs text-[#D4AF37] block">الرقم القومي (محمي)</span>
                <strong className="text-base font-mono dir-ltr inline-block">{member.nidMasked}</strong>
              </div>
              <div className="bg-white/10 rounded-2xl p-3.5">
                <span className="text-xs text-[#D4AF37] block">المصدر</span>
                <strong className="text-base">{member.source}</strong>
              </div>
              <div className="bg-white/10 rounded-2xl p-3.5">
                <span className="text-xs text-[#D4AF37] block">تاريخ الميلاد</span>
                <strong className="text-base">
                  {member.birthDate} {age !== null ? `(${age} سنة)` : ''}
                </strong>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#D4AF37]/30">
            <div className="flex items-center gap-2">
              <BadgeCheck className="w-5 h-5 text-[#D4AF37]" />
              <span className="text-sm font-bold">حالة السداد:</span>
              <span className={`px-3 py-1 rounded-full text-sm font-extrabold ${paymentBadge}`}>
                {member.paymentStatus}
              </span>
            </div>
            <span className="text-xs text-white/75">
              طريقة الدفع: <strong>{member.paymentMethod}</strong>
            </span>
          </div>
        </div>

        {isAdmin && member.needsReview && (
          <div className="bg-[#FEE2E2] text-[#DC2626] p-4 rounded-2xl font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>ملاحظة إدارية: {member.reviewReason}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button onClick={() => navigate('/subscriptions')} className="btn-gold flex-1">
            <CreditCard className="w-5 h-5" />
            <span>عرض اشتراكاتي وإيصالاتي</span>
          </button>
          {isAdmin && (
            <button onClick={() => navigate('/admin/members')} className="btn-primary flex-1">
              <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
              <span>تعديل العضو من الإدارة</span>
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
};
