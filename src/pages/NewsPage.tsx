import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Newspaper, Pin } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';

export const NewsPage: React.FC = () => {
  const { news, faqs } = useApp();
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id || null);

  const badgeStyle = (cat: string) => {
    if (cat === 'إعلان') return 'bg-[#FEF3C7] text-[#9C7216]';
    if (cat === 'تنبيه') return 'bg-[#FEE2E2] text-[#DC2626]';
    return 'bg-[#DCFCE7] text-[#15803D]';
  };

  return (
    <Layout title="الأخبار والأسئلة الشائعة">
      <div className="space-y-8">
        {/* News Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Newspaper className="w-6 h-6 text-[#C99A2E]" />
            <h1 className="font-heading font-extrabold text-[22px] md:text-[28px]">
              أخبار وإعلانات الجمعية
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {news.map((item) => (
              <article
                key={item.id}
                className="bg-white dark:bg-[#0D2240] rounded-2xl p-5 border border-[#0D2240]/10 dark:border-[#D4AF37]/30 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${badgeStyle(item.category)}`}>
                    {item.category}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-[#4B5C78] dark:text-white/70 font-bold">
                    {item.pinned && <Pin className="w-4 h-4 text-[#C99A2E]" />}
                    <span>{item.date}</span>
                  </div>
                </div>
                <h2 className="font-heading font-extrabold text-lg">{item.title}</h2>
                <p className="text-base leading-relaxed text-[#4B5C78] dark:text-white/85">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* FAQs Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-[#C99A2E]" />
            <h2 className="font-heading font-extrabold text-[22px] md:text-[26px]">
              الأسئلة الشائعة
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white dark:bg-[#0D2240] rounded-2xl border border-[#0D2240]/10 dark:border-[#D4AF37]/30 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full min-h-[56px] px-5 py-4 flex items-center justify-between gap-3 text-right font-heading font-bold text-base md:text-lg"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-[#C99A2E] shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-[#C99A2E] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-base text-[#4B5C78] dark:text-white/85 border-t border-[#0D2240]/10 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </Layout>
  );
};
