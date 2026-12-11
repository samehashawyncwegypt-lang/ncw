import React from 'react';
import { Award, Building2, Calendar } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';

export const BoardPage: React.FC = () => {
  const { boardMembers } = useApp();

  return (
    <Layout title="مجلس الإدارة">
      <div className="space-y-6">
        <div className="bg-gradient-to-l from-[#071326] to-[#153462] text-white rounded-3xl p-6 border-2 border-[#D4AF37]/60 shadow">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-heading font-extrabold text-[22px] md:text-[28px]">
                مجلس إدارة جمعية رعاية العاملين
              </h1>
              <p className="text-sm text-[#D4AF37] font-bold mt-1">
                المنتخب من الجمعية العمومية بتاريخ 28 مارس 2023 • عدد الأعضاء: {boardMembers.length}
              </p>
            </div>
            <span className="px-4 py-2 rounded-2xl bg-white/10 border border-[#D4AF37]/40 text-xs font-bold">
              الأسماء والمناصب وجهات العمل فقط
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {boardMembers.map((bm, idx) => (
            <div
              key={bm.id}
              className="bg-white dark:bg-[#0D2240] rounded-2xl p-5 border-2 border-[#0D2240]/10 dark:border-[#D4AF37]/30 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#0D2240] text-[#D4AF37] font-extrabold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#FEF3C7] text-[#9C7216] text-xs font-extrabold flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  {bm.role}
                </span>
              </div>

              <h2 className="font-heading font-extrabold text-lg text-[#0B1B33] dark:text-white">
                {bm.name}
              </h2>

              <div className="space-y-1.5 text-sm text-[#4B5C78] dark:text-white/80 pt-2 border-t border-[#0D2240]/10">
                <p className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#C99A2E] shrink-0" />
                  <span>{bm.department}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#C99A2E] shrink-0" />
                  <span>تاريخ الانتخاب: {bm.electionDate}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};
