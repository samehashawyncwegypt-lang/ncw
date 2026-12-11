import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CreditCard,
  FileSpreadsheet,
  FileText,
  Landmark,
  Mail,
  Settings,
  TrendingUp,
  UserCog,
  Users,
} from 'lucide-react';
import { Layout } from '../../components/Layout';
import { MemberSearchSection } from '../../components/MemberSearchSection';
import { useApp } from '../../context/AppContext';
import { calculateAge, formatCurrencyEGP } from '../../utils/arabic';

export const AdminDashboardPage: React.FC = () => {
  const { members, funds, contactMessages, settings, recordPayment } = useApp();
  const navigate = useNavigate();

  const activeCount = members.filter((m) => m.membershipType === 'عامل').length;
  const affiliateCount = members.filter((m) => m.membershipType === 'منتسب').length;
  const subOnlyCount = members.filter((m) => m.membershipType === 'اشتراك فقط').length;
  const needsReviewCount = members.filter((m) => m.needsReview).length;
  const overdueCount = members.filter((m) => m.paymentStatus === 'متأخر').length;
  const manualDueCount = members.filter(
    (m) => m.paymentMethod === 'دفع يدوي' && m.paymentStatus !== 'منتظم'
  ).length;
  const retiringSoonCount = members.filter((m) => {
    const age = calculateAge(m.birthDate);
    return age !== null && age >= 59 && age <= 65;
  }).length;
  const unreadMessagesCount = contactMessages.filter((m) => !m.read).length;

  const totalFundsBalance = funds.reduce((s, f) => s + f.balance, 0);
  const totalMonthlyFlow = funds.reduce((s, f) => s + f.monthlyInflow, 0);

  const adminModules = [
    { title: 'إدارة الأعضاء', desc: 'إضافة وتعديل وحذف الأعضاء', icon: Users, to: '/admin/members' },
    { title: 'السداد والإيصالات', desc: 'سداد فردي/جماعي، قروض، إعانات', icon: CreditCard, to: '/admin/payments' },
    { title: 'تذكيرات السداد', desc: `المتأخرون والدفع اليدوي (${manualDueCount + overdueCount})`, icon: Bell, to: '/admin/reminders' },
    { title: 'استيراد Excel / CSV', desc: 'معاينة وتأكيد قبل الحفظ', icon: FileSpreadsheet, to: '/admin/import' },
    { title: 'التقاعد والاكتواري', desc: 'جدول 2027–2047 وPDF/CSV', icon: CalendarClock, to: '/admin/retirement' },
    { title: 'الخطة والمالية والأعمار', desc: 'الخطة والسنوات المالية 9.9M', icon: TrendingUp, to: '/admin/plan' },
    { title: 'المجلس والأخبار والرسائل', desc: `رسائل غير مقروءة (${unreadMessagesCount})`, icon: UserCog, to: '/admin/content' },
    { title: 'الإعدادات والنسخ الاحتياطي', desc: 'الكود، JSON، سجل التعديلات', icon: Settings, to: '/admin/settings' },
  ];

  return (
    <Layout title="لوحة تحكم الإدارة">
      <div className="space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-4 border-2 border-[#0D2240]/10 dark:border-[#D4AF37]/30">
            <span className="text-xs font-bold text-[#4B5C78] dark:text-white/75 block">إجمالي السجلات</span>
            <strong className="font-heading text-3xl text-[#0D2240] dark:text-[#D4AF37]">{members.length}</strong>
            <p className="text-xs text-[#4B5C78] dark:text-white/70 mt-1">
              {activeCount} عامل • {affiliateCount} منتسب • {subOnlyCount} اشتراك فقط
            </p>
          </div>

          <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-4 border-2 border-[#0D2240]/10 dark:border-[#D4AF37]/30">
            <span className="text-xs font-bold text-[#4B5C78] dark:text-white/75 block">رصيد الصناديق الأربعة</span>
            <strong className="font-heading text-2xl md:text-3xl text-[#15803D] dark:text-[#4ADE80]">
              {formatCurrencyEGP(totalFundsBalance)}
            </strong>
            <p className="text-xs text-[#4B5C78] dark:text-white/70 mt-1">
              التحصيل الشهري بالخطة: {formatCurrencyEGP(totalMonthlyFlow)}
            </p>
          </div>

          <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-4 border-2 border-[#D97706]/30">
            <span className="text-xs font-bold text-[#D97706] block">تنبيهات السداد والمراجعة</span>
            <strong className="font-heading text-3xl text-[#D97706]">
              {overdueCount + needsReviewCount}
            </strong>
            <p className="text-xs text-[#4B5C78] dark:text-white/70 mt-1">
              {overdueCount} متأخر • {needsReviewCount} يحتاج مراجعة
            </p>
          </div>

          <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-4 border-2 border-[#0F766E]/30">
            <span className="text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF] block">قريبو التقاعد (59–65 سنة)</span>
            <strong className="font-heading text-3xl text-[#0F766E] dark:text-[#2DD4BF]">
              {retiringSoonCount}
            </strong>
            <p className="text-xs text-[#4B5C78] dark:text-white/70 mt-1">
              رسائل الأعضاء الواردة: {unreadMessagesCount}
            </p>
          </div>
        </div>

        {/* Alerts Strip */}
        {(needsReviewCount > 0 || overdueCount > 0 || unreadMessagesCount > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => navigate('/admin/members')}
              className="min-h-[56px] p-4 rounded-2xl bg-[#FEE2E2] text-[#DC2626] font-bold flex items-center gap-3 text-right"
            >
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <span>{needsReviewCount} عضو يحتاج مراجعة الرقم القومي / البيانات</span>
            </button>
            <button
              onClick={() => navigate('/admin/reminders')}
              className="min-h-[56px] p-4 rounded-2xl bg-[#FEF3C7] text-[#9C7216] font-bold flex items-center gap-3 text-right"
            >
              <Bell className="w-6 h-6 shrink-0" />
              <span>متابعة تذكيرات الدفع اليدوي ({manualDueCount}) والمتأخرين ({overdueCount})</span>
            </button>
            <button
              onClick={() => navigate('/admin/content')}
              className="min-h-[56px] p-4 rounded-2xl bg-[#CCFBF1] text-[#0F766E] font-bold flex items-center gap-3 text-right"
            >
              <Mail className="w-6 h-6 shrink-0" />
              <span>صندوق رسائل الأعضاء ({unreadMessagesCount} جديدة)</span>
            </button>
          </div>
        )}

        {/* Four Funds Summary */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-5 border border-[#0D2240]/10 dark:border-[#D4AF37]/30 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading font-extrabold text-xl flex items-center gap-2">
              <Landmark className="w-6 h-6 text-[#C99A2E]" />
              <span>مؤشرات الصناديق الأربعة</span>
            </h2>
            <span className="text-xs font-bold text-[#4B5C78] dark:text-white/75">
              اشتراك اللائحة: {settings.monthlyFee} ج.م/عضو ({formatCurrencyEGP(members.length * settings.monthlyFee)} شهريًا) • مستهدف الخطة: {formatCurrencyEGP(settings.monthlyCollectionTarget)}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {funds.map((f) => (
              <div key={f.id} className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/10">
                <span className="font-bold text-sm text-[#0D2240] dark:text-[#D4AF37] block">{f.name}</span>
                <strong className="font-heading text-xl block mt-1">{formatCurrencyEGP(f.balance)}</strong>
                <span className="text-xs text-[#15803D] dark:text-[#4ADE80] font-bold">
                  تدفق شهري: {formatCurrencyEGP(f.monthlyInflow)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Admin Module Shortcuts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {adminModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.to}
                onClick={() => navigate(mod.to)}
                className="min-h-[84px] p-4 rounded-2xl bg-white dark:bg-[#0D2240] border-2 border-[#0D2240]/10 dark:border-[#D4AF37]/30 hover:border-[#D4AF37] text-right flex items-center gap-3 shadow-sm transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-[#0D2240] text-[#D4AF37] flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base">{mod.title}</h3>
                  <p className="text-xs text-[#4B5C78] dark:text-white/75">{mod.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Embedded Big Search Bar inside Admin Dashboard */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-[#C99A2E]" />
            <h2 className="font-heading font-extrabold text-xl">البحث السريع في قاعدة الأعضاء</h2>
          </div>
          <MemberSearchSection
            onSelectMember={() => navigate('/admin/members')}
            onQuickPay={(m) =>
              recordPayment({
                memberIds: [m.id],
                month: new Date().toISOString().slice(0, 7),
                amount: settings.monthlyFee,
                method: m.paymentMethod,
              })
            }
            onAddNewMember={() => navigate('/admin/members')}
          />
        </div>
      </div>
    </Layout>
  );
};
