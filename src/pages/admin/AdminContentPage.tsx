import React, { useState } from 'react';
import { HelpCircle, Mail, Newspaper, Plus, Save, Trash2, Users } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { useApp } from '../../context/AppContext';
import type { BoardMember, NewsItem } from '../../types';
import { formatArabicDateTime } from '../../utils/arabic';

export const AdminContentPage: React.FC = () => {
  const {
    boardMembers,
    news,
    faqs,
    contactMessages,
    saveBoardMembers,
    saveNewsItem,
    deleteNewsItem,
    saveFaqItem,
    deleteFaqItem,
    markMessageRead,
  } = useApp();

  const [tab, setTab] = useState<'board' | 'news' | 'faqs' | 'messages'>('board');
  const [boardDraft, setBoardDraft] = useState<BoardMember[]>(boardMembers);

  // News form
  const [newsTitle, setNewsTitle] = useState('');
  const [newsBody, setNewsBody] = useState('');
  const [newsCategory, setNewsCategory] = useState<NewsItem['category']>('إعلان');

  // FAQ form
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  const handleSaveBoard = () => {
    saveBoardMembers(boardDraft);
  };

  const handleAddNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsBody.trim()) return;
    saveNewsItem({
      title: newsTitle.trim(),
      body: newsBody.trim(),
      category: newsCategory,
      date: new Date().toISOString().slice(0, 10),
    });
    setNewsTitle('');
    setNewsBody('');
  };

  const handleAddFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQ.trim() || !faqA.trim()) return;
    saveFaqItem({ question: faqQ.trim(), answer: faqA.trim() });
    setFaqQ('');
    setFaqA('');
  };

  return (
    <Layout title="إدارة المجلس والأخبار والأسئلة والرسائل">
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <button
            onClick={() => setTab('board')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'board'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <Users className="w-5 h-5" />
            <span>مجلس الإدارة ({boardMembers.length})</span>
          </button>
          <button
            onClick={() => setTab('news')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'news'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <Newspaper className="w-5 h-5" />
            <span>الأخبار ({news.length})</span>
          </button>
          <button
            onClick={() => setTab('faqs')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'faqs'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <HelpCircle className="w-5 h-5" />
            <span>الأسئلة الشائعة ({faqs.length})</span>
          </button>
          <button
            onClick={() => setTab('messages')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'messages'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <Mail className="w-5 h-5" />
            <span>رسائل الأعضاء ({contactMessages.filter((m) => !m.read).length})</span>
          </button>
        </div>

        {tab === 'board' && (
          <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading font-extrabold text-xl">
                  تعديل بيانات مجلس الإدارة (بعد أي انتخابات مع تسجيل التاريخ)
                </h2>
                <p className="text-sm text-[#4B5C78] dark:text-white/75">
                  تظهر للجمهور الأسماء والمناصب وجهات العمل وتاريخ الانتخاب فقط — بدون رقم قومي أو موبايل.
                </p>
              </div>
              <button onClick={handleSaveBoard} className="btn-gold">
                <Save className="w-5 h-5" />
                <span>حفظ التشكيل وتسجيل التاريخ</span>
              </button>
            </div>

            <div className="space-y-3">
              {boardDraft.map((bm, idx) => (
                <div
                  key={bm.id}
                  className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] grid grid-cols-1 md:grid-cols-4 gap-3"
                >
                  <input
                    type="text"
                    value={bm.name}
                    onChange={(e) => {
                      const next = [...boardDraft];
                      next[idx] = { ...bm, name: e.target.value };
                      setBoardDraft(next);
                    }}
                    placeholder="الاسم"
                    className="min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#0D2240] border border-[#0D2240]/20 font-bold"
                  />
                  <input
                    type="text"
                    value={bm.role}
                    onChange={(e) => {
                      const next = [...boardDraft];
                      next[idx] = { ...bm, role: e.target.value };
                      setBoardDraft(next);
                    }}
                    placeholder="المنصب"
                    className="min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#0D2240] border border-[#0D2240]/20"
                  />
                  <input
                    type="text"
                    value={bm.department}
                    onChange={(e) => {
                      const next = [...boardDraft];
                      next[idx] = { ...bm, department: e.target.value };
                      setBoardDraft(next);
                    }}
                    placeholder="جهة العمل"
                    className="min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#0D2240] border border-[#0D2240]/20"
                  />
                  <input
                    type="date"
                    value={bm.electionDate}
                    onChange={(e) => {
                      const next = [...boardDraft];
                      next[idx] = { ...bm, electionDate: e.target.value };
                      setBoardDraft(next);
                    }}
                    className="min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#0D2240] border border-[#0D2240]/20"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'news' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddNews}
              className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-3"
            >
              <h2 className="font-heading font-extrabold text-xl">إضافة خبر أو إعلان جديد</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  placeholder="عنوان الخبر أو الإعلان"
                  className="sm:col-span-2 min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                  required
                />
                <select
                  value={newsCategory}
                  onChange={(e) => setNewsCategory(e.target.value as NewsItem['category'])}
                  className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 font-bold"
                >
                  <option value="إعلان">إعلان</option>
                  <option value="خبر">خبر</option>
                  <option value="تنبيه">تنبيه</option>
                  <option value="نشاط">نشاط</option>
                </select>
              </div>
              <textarea
                rows={3}
                value={newsBody}
                onChange={(e) => setNewsBody(e.target.value)}
                placeholder="تفاصيل الخبر..."
                className="w-full p-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                required
              />
              <button type="submit" className="btn-gold">
                <Plus className="w-5 h-5" />
                <span>نشر الخبر</span>
              </button>
            </form>

            <div className="space-y-3">
              {news.map((n) => (
                <div
                  key={n.id}
                  className="bg-white dark:bg-[#0D2240] rounded-2xl p-4 border border-[#0D2240]/10 flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="text-xs font-bold text-[#9C7216] dark:text-[#D4AF37]">
                      {n.category} • {n.date}
                    </span>
                    <h3 className="font-bold text-base">{n.title}</h3>
                    <p className="text-sm text-[#4B5C78] dark:text-white/75">{n.body}</p>
                  </div>
                  <button
                    onClick={() => deleteNewsItem(n.id)}
                    className="p-2.5 rounded-xl bg-[#FEE2E2] text-[#DC2626]"
                    aria-label="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'faqs' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddFaq}
              className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-3"
            >
              <h2 className="font-heading font-extrabold text-xl">إضافة سؤال شائع</h2>
              <input
                type="text"
                value={faqQ}
                onChange={(e) => setFaqQ(e.target.value)}
                placeholder="السؤال"
                className="w-full min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                required
              />
              <textarea
                rows={2}
                value={faqA}
                onChange={(e) => setFaqA(e.target.value)}
                placeholder="الإجابة المختصرة"
                className="w-full p-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                required
              />
              <button type="submit" className="btn-gold">
                <Plus className="w-5 h-5" />
                <span>إضافة سؤال</span>
              </button>
            </form>

            <div className="space-y-3">
              {faqs.map((f) => (
                <div
                  key={f.id}
                  className="bg-white dark:bg-[#0D2240] rounded-2xl p-4 border border-[#0D2240]/10 flex items-start justify-between gap-3"
                >
                  <div>
                    <strong className="block text-base">{f.question}</strong>
                    <p className="text-sm text-[#4B5C78] dark:text-white/80 mt-1">{f.answer}</p>
                  </div>
                  <button
                    onClick={() => deleteFaqItem(f.id)}
                    className="p-2.5 rounded-xl bg-[#FEE2E2] text-[#DC2626]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'messages' && (
          <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
            <h2 className="font-heading font-extrabold text-xl">
              رسائل الأعضاء الواردة من «تواصل معنا»
            </h2>
            {contactMessages.length === 0 ? (
              <p className="text-[#4B5C78] dark:text-white/75">لا توجد رسائل واردة حاليًا.</p>
            ) : (
              <div className="space-y-3">
                {contactMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                      m.read
                        ? 'bg-[#F6F8FC] dark:bg-[#071326] border-[#0D2240]/10'
                        : 'bg-[#FEF3C7] text-[#071326] border-[#D4AF37]'
                    }`}
                  >
                    <div>
                      <strong className="block">{m.senderName}</strong>
                      <p className="text-sm mt-1">{m.message}</p>
                      <span className="text-xs opacity-75">{formatArabicDateTime(m.createdAt)}</span>
                    </div>
                    {!m.read && (
                      <button onClick={() => markMessageRead(m.id)} className="btn-primary">
                        تعليم كمقروءة
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};
