import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CreditCard,
  IdCard,
  Newspaper,
  PhoneCall,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';

export const HomePage: React.FC = () => {
  const { session, isAdmin, currentMember, members } = useApp();
  const navigate = useNavigate();

  // Exact 6 large icons on the Home screen as specified in Phase 1
  const tiles = [
    {
      title: 'بطاقتي',
      subtitle: 'بيانات العضوية والرقم المخفي',
      icon: IdCard,
      to: '/my-card',
      accent: 'from-[#0D2240] to-[#153462]',
    },
    {
      title: 'اشتراكاتي',
      subtitle: 'الاشتراك الشهري والإيصالات',
      icon: CreditCard,
      to: '/subscriptions',
      accent: 'from-[#153462] to-[#0D2240]',
    },
    {
      title: 'مجلس الإدارة',
      subtitle: 'التشكيل المنتخب 28 مارس 2023',
      icon: Users,
      to: '/board',
      accent: 'from-[#0D2240] to-[#153462]',
    },
    {
      title: 'اللائحة',
      subtitle: 'النظام الأساسي وتحميل PDF',
      icon: BookOpen,
      to: '/bylaws',
      accent: 'from-[#153462] to-[#0D2240]',
    },
    {
      title: 'الأخبار',
      subtitle: 'الإعلانات والأسئلة الشائعة',
      icon: Newspaper,
      to: '/news',
      accent: 'from-[#0D2240] to-[#153462]',
    },
    {
      title: 'تواصل معنا',
      subtitle: 'الهاتف والواتساب ورسائل الإدارة',
      icon: PhoneCall,
      to: '/contact',
      accent: 'from-[#153462] to-[#0D2240]',
    },
  ];

  const needsReviewCount = members.filter((m) => m.needsReview).length;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-l from-[#071326] via-[#0D2240] to-[#153462] text-white rounded-3xl p-6 border-2 border-[#D4AF37]/60 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-[#D4AF37] font-bold">
              {isAdmin ? 'حساب إدارة الجمعية' : 'بوابة العضو'}
            </p>
            <h1 className="font-heading font-extrabold text-[24px] md:text-[32px]">
              مرحبًا {session?.displayName}
            </h1>
            {currentMember && (
              <p className="text-white/85 text-base">
                {currentMember.jobTitle} • عضوية{' '}
                <span className="text-[#D4AF37] font-bold">{currentMember.membershipType}</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/search')}
              className="btn-gold"
            >
              <Search className="w-5 h-5" />
              <span>{isAdmin ? 'البحث في كشف الأعضاء' : 'عرض سجلي والبحث'}</span>
            </button>
            {isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className="min-h-[56px] px-6 py-3 rounded-xl bg-white text-[#071326] font-extrabold hover:bg-[#FEF3C7] flex items-center gap-2 shadow"
              >
                <ShieldCheck className="w-5 h-5 text-[#9C7216]" />
                <span>لوحة تحكم الإدارة ({members.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Admin Quick Alert Strip */}
        {isAdmin && needsReviewCount > 0 && (
          <div className="bg-[#FEF3C7] border border-[#D97706]/40 text-[#9C7216] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold">
              تنبيه إداري: يوجد {needsReviewCount} سجلًا يحتاج مراجعة (رقم قومي غير مكتمل أو خانة الاشتراك فقط).
            </p>
            <button
              onClick={() => navigate('/admin/members')}
              className="min-h-[48px] px-4 rounded-xl bg-[#0D2240] text-white font-bold text-sm"
            >
              مراجعة السجلات الآن
            </button>
          </div>
        )}

        {/* The 6 Core Big Icons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.to}
                onClick={() => navigate(tile.to)}
                className="group bg-white dark:bg-[#0D2240] rounded-3xl p-6 border-2 border-[#0D2240]/10 dark:border-[#D4AF37]/30 hover:border-[#D4AF37] shadow-sm hover:shadow-xl transition-all text-right flex items-center gap-4 min-h-[124px]"
              >
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${tile.accent} text-[#D4AF37] flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-heading font-extrabold text-[20px] md:text-[22px] text-[#0B1B33] dark:text-white">
                    {tile.title}
                  </h2>
                  <p className="text-sm text-[#4B5C78] dark:text-white/75 font-medium">
                    {tile.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};
