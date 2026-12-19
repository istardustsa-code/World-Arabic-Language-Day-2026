import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Download,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Trash2,
  XCircle,
} from 'lucide-react';
import { auth, db, googleProvider, PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import { downloadCertificatePdf } from '../lib/certificatePdf';
import {
  deleteFactAdmin,
  deleteGalleryAdmin,
  deleteMemoryPairAdmin,
  deleteNewsAdmin,
  deletePoemAdmin,
  deleteQuestionAdmin,
  deleteSubmissionAdmin,
  deleteWordOfDayAdmin,
  deleteWordWallAdmin,
  fetchAllCertificatesAdmin,
  fetchAllSubmissionsAdmin,
  saveFactAdmin,
  saveGalleryAdmin,
  saveMemoryPairAdmin,
  saveNewsAdmin,
  savePoemAdmin,
  saveQuestionAdmin,
  saveWordOfDayAdmin,
  updateSubmissionStatusAdmin,
} from '../lib/festivalStore';
import { formatArabicDate } from '../lib/moderation';
import { OrnamentHeader } from './OrnamentHeader';
import type {
  CertificateRecord,
  Difficulty,
  FactRecord,
  GalleryItemRecord,
  MemoryPairRecord,
  NewsRecord,
  PlatformStatsRecord,
  PoemRecord,
  QuestionRecord,
  SubmissionRecord,
  WordOfDayRecord,
  WordWallRecord,
} from '../types';

type AdminTab =
  | 'overview'
  | 'submissions'
  | 'certificates'
  | 'news'
  | 'poems'
  | 'facts'
  | 'questions'
  | 'memory'
  | 'gallery'
  | 'wordwall'
  | 'wordofday';

interface AdminViewProps {
  stats: PlatformStatsRecord;
  news: NewsRecord[];
  poems: PoemRecord[];
  facts: FactRecord[];
  questions: QuestionRecord[];
  memoryPairs: MemoryPairRecord[];
  gallery: GalleryItemRecord[];
  wordWall: WordWallRecord[];
  wordsOfDay: WordOfDayRecord[];
  onRefreshPublicData: () => Promise<void>;
  onBackHome: () => void;
}

export function AdminView({
  stats,
  news,
  poems,
  facts,
  questions,
  memoryPairs,
  gallery,
  wordWall,
  wordsOfDay,
  onRefreshPublicData,
  onBackHome,
}: AdminViewProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);

  // Simple form states
  const [newsForm, setNewsForm] = useState({
    title: '',
    summary: '',
    category: 'المجامع اللغوية',
    sourceName: '',
    sourceUrl: 'https://',
    publishedDate: '18 ديسمبر 2026',
  });
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [poemForm, setPoemForm] = useState({
    title: '',
    poet: '',
    poetBio: '',
    era: 'العصر الحديث',
    category: 'في حب اللغة العربية',
    sadr: '',
    ajuz: '',
    verses: '',
  });
  const [factForm, setFactForm] = useState({
    title: '',
    body: '',
    category: 'معلومات مدهشة',
  });
  const [questionForm, setQuestionForm] = useState({
    prompt: '',
    category: 'معاني المفردات',
    difficulty: 'سهل' as Difficulty,
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctIndex: 0,
    explanation: '',
  });
  const [memoryForm, setMemoryForm] = useState({
    type: 'معنى' as MemoryPairRecord['type'],
    difficulty: 'سهل' as Difficulty,
    first: '',
    second: '',
  });
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    description: '',
    category: 'صور الاحتفال',
    mediaType: 'image' as 'image' | 'video',
    mediaUrl: 'https://',
    author: 'إدارة المنصة',
  });
  const [wodForm, setWodForm] = useState({
    word: '',
    meaning: '',
    synonym: '',
    antonym: '',
    origin: '',
    example: '',
    dateKey: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setIsAuthorized(false);
        setAuthReady(true);
        return;
      }
      let ok = u.emailVerified && u.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
      if (!ok && u.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', u.uid));
          ok = adminDoc.exists();
        } catch {
          ok = false;
        }
      }
      setIsAuthorized(ok);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadAdminRecords = async () => {
    setLoading(true);
    setError('');
    try {
      const [subs, certs] = await Promise.all([
        fetchAllSubmissionsAdmin(),
        fetchAllCertificatesAdmin(),
      ]);
      setSubmissions(subs);
      setCertificates(certs);
    } catch (err) {
      console.error(err);
      setError('تعذر جلب سجلات الإدارة. تأكد من صلاحيات الحساب.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && isAuthorized) {
      void loadAdminRecords();
    }
  }, [authReady, isAuthorized]);

  const handleLogin = async () => {
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setError('تم إلغاء تسجيل الدخول أو تعذر إتمامه. يُرجى المحاولة مجدداً.');
    }
  };

  const notify = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3500);
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#6E2133] mx-auto" />
      </div>
    );
  }

  if (!user || !isAuthorized) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <OrnamentHeader
          kicker="الإشراف الإداري المحمي"
          title="لوحة الإدارة"
          subtitle="مساحة محمية خاصة بمعلمة اللغة العربية عبير شراحيلي ومديرة المدرسة فاطمة شراحيلي لإدارة محتوى المنصة والمشاركات والشهادات."
          onBackHome={onBackHome}
        />

        <div className="bg-white border border-[#DFD3C0] p-8 text-center">
          <Lock className="w-10 h-10 text-[#6E2133] mx-auto mb-4 stroke-[1.5]" />
          {!user ? (
            <>
              <p className="text-sm text-[#5C4F43] leading-relaxed mb-6">
                يُرجى تسجيل الدخول باستخدام حساب Google المعتمد للإشراف على منصة «بحروفنا نرتقي».
              </p>
              <button
                type="button"
                onClick={handleLogin}
                className="px-7 py-3 bg-[#6E2133] text-[#FBF8F3] text-sm font-semibold hover:bg-[#541625] transition-colors cursor-pointer"
              >
                تسجيل الدخول بحساب Google المعتمد
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-[#6E2133] font-medium mb-2">
                هذا الحساب ({user.email}) غير مخوّل بدخول لوحة الإدارة.
              </p>
              <p className="text-xs text-[#5C4F43] mb-6">
                تواصل مع إدارة المنصة لإضافة بريدك الإلكتروني إلى قائمة المشرفين المعتمدين.
              </p>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="px-5 py-2.5 border border-[#B08A42] text-xs font-medium text-[#231B16] hover:bg-[#F5EFE6] cursor-pointer"
              >
                تسجيل الخروج
              </button>
            </>
          )}
          {error && <p className="mt-4 text-xs text-[#6E2133]">{error}</p>}
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'نظرة عامة' },
    { id: 'submissions', label: `المشاركات (${submissions.length})` },
    { id: 'certificates', label: `الشهادات (${certificates.length})` },
    { id: 'news', label: 'الأخبار' },
    { id: 'poems', label: 'القصائد' },
    { id: 'facts', label: 'الموسوعة' },
    { id: 'questions', label: 'الأسئلة' },
    { id: 'memory', label: 'الذاكرة' },
    { id: 'gallery', label: 'المعرض' },
    { id: 'wordwall', label: 'جدار الكلمات' },
    { id: 'wordofday', label: 'كلمة اليوم' },
  ];

  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  const approvedCount = submissions.filter((s) => s.status === 'approved').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <OrnamentHeader
          kicker={`مسجل الدخول: ${user.displayName || user.email}`}
          title="لوحة الإدارة"
          subtitle="إدارة المشاركات الكتابية، الشهادات، الأخبار، القصائد، المعلومات اللغوية، المسابقات، المعرض، وجدار الكلمات."
          onBackHome={onBackHome}
        />
        <button
          type="button"
          onClick={() => signOut(auth)}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#DFD3C0] text-xs font-medium text-[#5C4F43] hover:text-[#6E2133] hover:border-[#6E2133] cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>

      {feedback && (
        <div className="mb-6 p-3.5 bg-[#4F5D3A]/10 border border-[#4F5D3A] text-sm text-[#231B16] font-medium">
          {feedback}
        </div>
      )}
      {error && (
        <div className="mb-6 p-3.5 bg-[#6E2133]/10 border border-[#6E2133] text-sm text-[#6E2133]">
          {error}
        </div>
      )}

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#EDE5D8] pb-4 mb-8">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
              tab === t.id
                ? 'bg-[#6E2133] text-[#FBF8F3] border-[#6E2133]'
                : 'bg-white text-[#5C4F43] border-[#EDE5D8] hover:border-[#B08A42]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="py-6 flex items-center gap-2 text-xs text-[#5C4F43]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>جارٍ تحديث البيانات...</span>
        </div>
      )}

      {tab === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'إجمالي الزيارات', value: stats.totalVisits },
            { label: 'مشاركات قيد المراجعة', value: pendingCount },
            { label: 'مشاركات معتمدة', value: approvedCount },
            { label: 'الشهادات الصادرة', value: certificates.length },
            { label: 'جولات الألعاب والتحديات', value: stats.totalGamesPlayed },
            { label: 'الأخبار المنشورة', value: news.length },
            { label: 'القصائد في الديوان', value: poems.length },
            { label: 'كلمات الجدار', value: wordWall.length },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-[#EDE5D8] p-6">
              <div className="text-xs text-[#5C4F43] mb-2">{stat.label}</div>
              <div className="font-display text-4xl font-bold text-[#6E2133] tabular-nums">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'submissions' && (
        <div className="space-y-4">
          {submissions.length === 0 ? (
            <div className="bg-white border border-[#EDE5D8] p-10 text-center text-sm text-[#5C4F43]">
              لا توجد مشاركات مرسلة في قاعدة البيانات بعد.
            </div>
          ) : (
            submissions.map((sub) => (
              <div key={sub.id} className="bg-white border border-[#EDE5D8] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="text-xs text-[#5C4F43]">
                    <strong className="text-[#231B16]">{sub.fullName}</strong> · {sub.category} ·{' '}
                    <span className="font-mono" dir="ltr">{sub.referenceCode}</span> ·{' '}
                    <span>{formatArabicDate(sub.createdAtMs)}</span>
                  </div>
                  <div className="text-xs font-semibold">
                    {sub.status === 'approved' ? (
                      <span className="text-[#4F5D3A]">معتمدة</span>
                    ) : sub.status === 'rejected' ? (
                      <span className="text-[#6E2133]">مرفوضة</span>
                    ) : (
                      <span className="text-[#B08A42]">بانتظار المراجعة</span>
                    )}
                  </div>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#6E2133] mb-2">
                  {sub.title}
                </h3>
                <p className="text-sm text-[#231B16] leading-relaxed whitespace-pre-line mb-5">
                  {sub.content}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await updateSubmissionStatusAdmin(sub.id, 'approved');
                      await loadAdminRecords();
                      await onRefreshPublicData();
                      notify('تم اعتماد المشاركة وظهرت الآن في المعرض العام.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#4F5D3A] text-[#FBF8F3] text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>اعتماد</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateSubmissionStatusAdmin(sub.id, 'rejected');
                      await loadAdminRecords();
                      await onRefreshPublicData();
                      notify('تم رفض المشاركة.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#6E2133] text-[#6E2133] text-xs font-semibold cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>رفض</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteSubmissionAdmin(sub.id);
                      await loadAdminRecords();
                      await onRefreshPublicData();
                      notify('تم حذف المشاركة نهائياً.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs text-[#817264] hover:text-[#6E2133] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'certificates' && (
        <div className="bg-white border border-[#EDE5D8] overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-[#F5EFE6] border-b border-[#EDE5D8] text-xs text-[#5C4F43]">
              <tr>
                <th className="py-3 px-5">رقم التحقق</th>
                <th className="py-3 px-5">اسم المشارك</th>
                <th className="py-3 px-5">عنوان المشاركة</th>
                <th className="py-3 px-5">تاريخ الإصدار</th>
                <th className="py-3 px-5">تحميل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE5D8]">
              {certificates.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#5C4F43]">
                    لم تُصدر شهادات في السجل بعد.
                  </td>
                </tr>
              ) : (
                certificates.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-5 font-mono text-xs text-[#6E2133]" dir="ltr">
                      {c.verificationCode}
                    </td>
                    <td className="py-3 px-5 font-semibold">{c.participantName}</td>
                    <td className="py-3 px-5">{c.submissionTitle}</td>
                    <td className="py-3 px-5 text-xs text-[#5C4F43]">
                      {formatArabicDate(c.issuedAtMs)}
                    </td>
                    <td className="py-3 px-5">
                      <button
                        type="button"
                        onClick={() => void downloadCertificatePdf(c)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F5D3A] hover:underline cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'news' && (
        <div className="space-y-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await saveNewsAdmin(newsForm, editingNewsId || undefined);
                setNewsForm({
                  title: '',
                  summary: '',
                  category: 'المجامع اللغوية',
                  sourceName: '',
                  sourceUrl: 'https://',
                  publishedDate: '18 ديسمبر 2026',
                });
                setEditingNewsId(null);
                await onRefreshPublicData();
                notify(editingNewsId ? 'تم تحديث الخبر بنجاح.' : 'تم إضافة الخبر بنجاح.');
              } catch (err) {
                setError(err instanceof Error ? err.message : 'تعذر حفظ الخبر.');
              }
            }}
            className="bg-white border border-[#EDE5D8] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              required
              placeholder="عنوان الخبر"
              value={newsForm.title}
              onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]"
            />
            <input
              required
              placeholder="التصنيف"
              value={newsForm.category}
              onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]"
            />
            <input
              required
              placeholder="اسم المصدر الموثوق"
              value={newsForm.sourceName}
              onChange={(e) => setNewsForm({ ...newsForm, sourceName: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]"
            />
            <input
              required
              dir="ltr"
              placeholder="https://source-url.org"
              value={newsForm.sourceUrl}
              onChange={(e) => setNewsForm({ ...newsForm, sourceUrl: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3] text-left"
            />
            <input
              required
              placeholder="تاريخ النشر"
              value={newsForm.publishedDate}
              onChange={(e) => setNewsForm({ ...newsForm, publishedDate: e.target.value })}
              className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]"
            />
            <textarea
              required
              rows={2}
              placeholder="ملخص الخبر الموثّق"
              value={newsForm.summary}
              onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
              className="md:col-span-2 px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]"
            />
            <div className="md:col-span-2 flex items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{editingNewsId ? 'حفظ التعديل' : 'إضافة خبر موثّق'}</span>
              </button>
              {editingNewsId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNewsId(null);
                    setNewsForm({
                      title: '',
                      summary: '',
                      category: 'المجامع اللغوية',
                      sourceName: '',
                      sourceUrl: 'https://',
                      publishedDate: '18 ديسمبر 2026',
                    });
                  }}
                  className="px-4 py-2.5 border border-[#DFD3C0] text-xs text-[#5C4F43] cursor-pointer"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3">
            {news.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#EDE5D8] p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-[#4F5D3A]">
                    {item.category} · {item.publishedDate} · {item.sourceName}
                  </div>
                  <div className="font-semibold text-sm text-[#231B16]">{item.title}</div>
                </div>
                {item.source === 'cloud' && (
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNewsId(item.id);
                        setNewsForm({
                          title: item.title,
                          summary: item.summary,
                          category: item.category,
                          sourceName: item.sourceName,
                          sourceUrl: item.sourceUrl,
                          publishedDate: item.publishedDate,
                        });
                      }}
                      className="text-xs text-[#4F5D3A] hover:underline cursor-pointer"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteNewsAdmin(item.id);
                        await onRefreshPublicData();
                        notify('تم حذف الخبر.');
                      }}
                      className="text-xs text-[#6E2133] hover:underline cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'poems' && (
        <div className="space-y-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await savePoemAdmin(poemForm);
              setPoemForm({
                title: '',
                poet: '',
                poetBio: '',
                era: 'العصر الحديث',
                category: 'في حب اللغة العربية',
                sadr: '',
                ajuz: '',
                verses: '',
              });
              await onRefreshPublicData();
              notify('تمت إضافة القصيدة إلى الديوان.');
            }}
            className="bg-white border border-[#EDE5D8] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input required placeholder="عنوان القصيدة" value={poemForm.title} onChange={(e) => setPoemForm({ ...poemForm, title: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input required placeholder="اسم الشاعر" value={poemForm.poet} onChange={(e) => setPoemForm({ ...poemForm, poet: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="العصر الأدبي" value={poemForm.era} onChange={(e) => setPoemForm({ ...poemForm, era: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="التصنيف" value={poemForm.category} onChange={(e) => setPoemForm({ ...poemForm, category: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="صدر البيت (لمسابقة أكمل البيت)" value={poemForm.sadr} onChange={(e) => setPoemForm({ ...poemForm, sadr: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="عجز البيت" value={poemForm.ajuz} onChange={(e) => setPoemForm({ ...poemForm, ajuz: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="نبذة موجزة عن الشاعر" value={poemForm.poetBio} onChange={(e) => setPoemForm({ ...poemForm, poetBio: e.target.value })} className="md:col-span-2 px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <textarea required rows={3} placeholder="الأبيات الشعرية" value={poemForm.verses} onChange={(e) => setPoemForm({ ...poemForm, verses: e.target.value })} className="md:col-span-2 px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <button type="submit" className="md:col-span-2 justify-self-start inline-flex items-center gap-2 px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>إضافة قصيدة</span>
            </button>
          </form>
          <div className="space-y-2">
            {poems.map((p) => (
              <div key={p.id} className="bg-white border border-[#EDE5D8] p-4 flex items-center justify-between">
                <span className="text-sm font-medium">{p.title} — {p.poet}</span>
                {p.source === 'cloud' && (
                  <button type="button" onClick={async () => { await deletePoemAdmin(p.id); await onRefreshPublicData(); notify('تم حذف القصيدة.'); }} className="text-xs text-[#6E2133] cursor-pointer">
                    حذف
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'facts' && (
        <div className="space-y-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveFactAdmin(factForm);
              setFactForm({ title: '', body: '', category: 'معلومات مدهشة' });
              await onRefreshPublicData();
              notify('تمت إضافة المعلومة اللغوية.');
            }}
            className="bg-white border border-[#EDE5D8] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input required placeholder="عنوان المعلومة" value={factForm.title} onChange={(e) => setFactForm({ ...factForm, title: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input required placeholder="التصنيف" value={factForm.category} onChange={(e) => setFactForm({ ...factForm, category: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <textarea required rows={3} placeholder="نص المعلومة" value={factForm.body} onChange={(e) => setFactForm({ ...factForm, body: e.target.value })} className="md:col-span-2 px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <button type="submit" className="md:col-span-2 justify-self-start inline-flex items-center gap-2 px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>إضافة معلومة</span>
            </button>
          </form>
          <div className="space-y-2">
            {facts.filter((f) => f.source === 'cloud').map((f) => (
              <div key={f.id} className="bg-white border border-[#EDE5D8] p-4 flex items-center justify-between">
                <span className="text-sm">{f.title} ({f.category})</span>
                <button type="button" onClick={async () => { await deleteFactAdmin(f.id); await onRefreshPublicData(); notify('تم حذف المعلومة.'); }} className="text-xs text-[#6E2133] cursor-pointer">
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'questions' && (
        <div className="space-y-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveQuestionAdmin({
                prompt: questionForm.prompt,
                category: questionForm.category,
                difficulty: questionForm.difficulty,
                type: 'choice',
                options: [questionForm.opt0, questionForm.opt1, questionForm.opt2, questionForm.opt3].filter(Boolean),
                correctIndex: questionForm.correctIndex,
                explanation: questionForm.explanation,
              });
              setQuestionForm({
                prompt: '',
                category: 'معاني المفردات',
                difficulty: 'سهل',
                opt0: '',
                opt1: '',
                opt2: '',
                opt3: '',
                correctIndex: 0,
                explanation: '',
              });
              await onRefreshPublicData();
              notify('تمت إضافة السؤال إلى بنك التحديات.');
            }}
            className="bg-white border border-[#EDE5D8] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input required placeholder="نص السؤال" value={questionForm.prompt} onChange={(e) => setQuestionForm({ ...questionForm, prompt: e.target.value })} className="md:col-span-2 px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input required placeholder="التصنيف" value={questionForm.category} onChange={(e) => setQuestionForm({ ...questionForm, category: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <select value={questionForm.difficulty} onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value as Difficulty })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]">
              <option value="سهل">سهل</option>
              <option value="متوسط">متوسط</option>
              <option value="صعب">صعب</option>
            </select>
            <input required placeholder="الخيار الأول (0)" value={questionForm.opt0} onChange={(e) => setQuestionForm({ ...questionForm, opt0: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input required placeholder="الخيار الثاني (1)" value={questionForm.opt1} onChange={(e) => setQuestionForm({ ...questionForm, opt1: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="الخيار الثالث (2)" value={questionForm.opt2} onChange={(e) => setQuestionForm({ ...questionForm, opt2: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="الخيار الرابع (3)" value={questionForm.opt3} onChange={(e) => setQuestionForm({ ...questionForm, opt3: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <select value={questionForm.correctIndex} onChange={(e) => setQuestionForm({ ...questionForm, correctIndex: Number(e.target.value) })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]">
              <option value={0}>الإجابة الصحيحة: الخيار الأول</option>
              <option value={1}>الإجابة الصحيحة: الخيار الثاني</option>
              <option value={2}>الإجابة الصحيحة: الخيار الثالث</option>
              <option value={3}>الإجابة الصحيحة: الخيار الرابع</option>
            </select>
            <input placeholder="شرح مختصر للإجابة" value={questionForm.explanation} onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <button type="submit" className="md:col-span-2 justify-self-start inline-flex items-center gap-2 px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>إضافة سؤال</span>
            </button>
          </form>
          <div className="space-y-2">
            {questions.filter((q) => q.source === 'cloud').map((q) => (
              <div key={q.id} className="bg-white border border-[#EDE5D8] p-4 flex items-center justify-between">
                <span className="text-sm">{q.prompt} ({q.difficulty})</span>
                <button type="button" onClick={async () => { await deleteQuestionAdmin(q.id); await onRefreshPublicData(); notify('تم حذف السؤال.'); }} className="text-xs text-[#6E2133] cursor-pointer">
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'memory' && (
        <div className="space-y-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveMemoryPairAdmin(memoryForm);
              setMemoryForm({ type: 'معنى', difficulty: 'سهل', first: '', second: '' });
              await onRefreshPublicData();
              notify('تمت إضافة زوج جديد إلى لعبة الذاكرة.');
            }}
            className="bg-white border border-[#EDE5D8] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <select value={memoryForm.type} onChange={(e) => setMemoryForm({ ...memoryForm, type: e.target.value as MemoryPairRecord['type'] })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]">
              <option value="معنى">الكلمة ومعناها</option>
              <option value="ضد">الكلمة وضدها</option>
              <option value="حرف">الحرف وشكله</option>
              <option value="مثل">المثل وتكملته</option>
            </select>
            <select value={memoryForm.difficulty} onChange={(e) => setMemoryForm({ ...memoryForm, difficulty: e.target.value as Difficulty })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]">
              <option value="سهل">سهل</option>
              <option value="متوسط">متوسط</option>
              <option value="صعب">صعب</option>
            </select>
            <input required placeholder="البطاقة الأولى" value={memoryForm.first} onChange={(e) => setMemoryForm({ ...memoryForm, first: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input required placeholder="البطاقة المطابقة" value={memoryForm.second} onChange={(e) => setMemoryForm({ ...memoryForm, second: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <button type="submit" className="md:col-span-2 justify-self-start inline-flex items-center gap-2 px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>إضافة زوج</span>
            </button>
          </form>
          <div className="space-y-2">
            {memoryPairs.filter((p) => p.source === 'cloud').map((p) => (
              <div key={p.id} className="bg-white border border-[#EDE5D8] p-4 flex items-center justify-between">
                <span className="text-sm">{p.first} ↔ {p.second} ({p.type})</span>
                <button type="button" onClick={async () => { await deleteMemoryPairAdmin(p.id); await onRefreshPublicData(); notify('تم حذف الزوج.'); }} className="text-xs text-[#6E2133] cursor-pointer">
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'gallery' && (
        <div className="space-y-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await saveGalleryAdmin(galleryForm);
                setGalleryForm({ title: '', description: '', category: 'صور الاحتفال', mediaType: 'image', mediaUrl: 'https://', author: 'إدارة المنصة' });
                await onRefreshPublicData();
                notify('تمت إضافة العنصر إلى المعرض.');
              } catch (err) {
                setError(err instanceof Error ? err.message : 'تعذر الحفظ.');
              }
            }}
            className="bg-white border border-[#EDE5D8] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input required placeholder="العنوان" value={galleryForm.title} onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input required placeholder="التصنيف" value={galleryForm.category} onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <select value={galleryForm.mediaType} onChange={(e) => setGalleryForm({ ...galleryForm, mediaType: e.target.value as 'image' | 'video' })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]">
              <option value="image">صورة</option>
              <option value="video">رابط فيديو</option>
            </select>
            <input required dir="ltr" placeholder="https://media-url..." value={galleryForm.mediaUrl} onChange={(e) => setGalleryForm({ ...galleryForm, mediaUrl: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3] text-left" />
            <input placeholder="المؤلف / الجهة" value={galleryForm.author} onChange={(e) => setGalleryForm({ ...galleryForm, author: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="وصف مختصر" value={galleryForm.description} onChange={(e) => setGalleryForm({ ...galleryForm, description: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <button type="submit" className="md:col-span-2 justify-self-start inline-flex items-center gap-2 px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>إضافة للمعرض</span>
            </button>
          </form>
          <div className="space-y-2">
            {gallery.filter((g) => g.source === 'cloud').map((g) => (
              <div key={g.id} className="bg-white border border-[#EDE5D8] p-4 flex items-center justify-between">
                <span className="text-sm">{g.title} ({g.category})</span>
                <button type="button" onClick={async () => { await deleteGalleryAdmin(g.id); await onRefreshPublicData(); notify('تم حذف العنصر.'); }} className="text-xs text-[#6E2133] cursor-pointer">
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'wordwall' && (
        <div className="space-y-2">
          {wordWall.filter((w) => w.source === 'cloud').length === 0 ? (
            <div className="bg-white border border-[#EDE5D8] p-8 text-center text-sm text-[#5C4F43]">
              لا توجد كلمات مضافة من الزوار في السحابة بعد.
            </div>
          ) : (
            wordWall.filter((w) => w.source === 'cloud').map((w) => (
              <div key={w.id} className="bg-white border border-[#EDE5D8] p-4 flex items-center justify-between">
                <div>
                  <strong className="font-display text-xl text-[#6E2133]">{w.word}</strong>
                  <span className="text-xs text-[#5C4F43] mr-3">({w.author}) · {w.likes} إعجاب</span>
                </div>
                <button type="button" onClick={async () => { await deleteWordWallAdmin(w.id); await onRefreshPublicData(); notify('تم حذف الكلمة من الجدار.'); }} className="text-xs text-[#6E2133] cursor-pointer">
                  حذف
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'wordofday' && (
        <div className="space-y-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveWordOfDayAdmin(wodForm);
              setWodForm({ word: '', meaning: '', synonym: '', antonym: '', origin: '', example: '', dateKey: new Date().toISOString().slice(0, 10) });
              await onRefreshPublicData();
              notify('تمت إضافة كلمة اليوم بنجاح.');
            }}
            className="bg-white border border-[#EDE5D8] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input required placeholder="الكلمة" value={wodForm.word} onChange={(e) => setWodForm({ ...wodForm, word: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input required placeholder="التاريخ (YYYY-MM-DD)" dir="ltr" value={wodForm.dateKey} onChange={(e) => setWodForm({ ...wodForm, dateKey: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3] text-left" />
            <input required placeholder="المعنى" value={wodForm.meaning} onChange={(e) => setWodForm({ ...wodForm, meaning: e.target.value })} className="md:col-span-2 px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="المرادف" value={wodForm.synonym} onChange={(e) => setWodForm({ ...wodForm, synonym: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="الضد" value={wodForm.antonym} onChange={(e) => setWodForm({ ...wodForm, antonym: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="الأصل اللغوي" value={wodForm.origin} onChange={(e) => setWodForm({ ...wodForm, origin: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <input placeholder="مثال في جملة" value={wodForm.example} onChange={(e) => setWodForm({ ...wodForm, example: e.target.value })} className="px-3.5 py-2.5 text-sm border border-[#DFD3C0] bg-[#FBF8F3]" />
            <button type="submit" className="md:col-span-2 justify-self-start inline-flex items-center gap-2 px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>حفظ كلمة اليوم</span>
            </button>
          </form>
          <div className="space-y-2">
            {wordsOfDay.filter((w) => w.source === 'cloud').map((w) => (
              <div key={w.id} className="bg-white border border-[#EDE5D8] p-4 flex items-center justify-between">
                <span className="text-sm">{w.word} — {w.dateKey}</span>
                <button type="button" onClick={async () => { await deleteWordOfDayAdmin(w.id); await onRefreshPublicData(); notify('تم حذف الكلمة.'); }} className="text-xs text-[#6E2133] cursor-pointer">
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
