import { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Copy,
  Heart,
  Loader2,
  MessageSquare,
  PenTool,
  Search,
  Send,
} from 'lucide-react';
import { FESTIVAL_META } from '../data/festivalContent';
import {
  addWordWallEntry,
  createSubmission,
  issueCertificateForSubmission,
  likeWordWallEntry,
} from '../lib/festivalStore';
import {
  countArabicWords,
  formatArabicDate,
  hasInappropriateContent,
} from '../lib/moderation';
import { OrnamentHeader } from './OrnamentHeader';
import type {
  CertificateRecord,
  SubmissionCategory,
  SubmissionRecord,
  WordWallRecord,
} from '../types';

interface SubmitViewProps {
  approvedSubmissions: SubmissionRecord[];
  wordWall: WordWallRecord[];
  onWordAdded: (entry: WordWallRecord) => void;
  onWordLiked: (id: string) => void;
  onCertificateIssued: (cert: CertificateRecord) => void;
  onSubmissionCreated: (created: SubmissionRecord) => void;
  onBackHome: () => void;
}

const CATEGORIES: SubmissionCategory[] = [
  'خاطرة',
  'قصيدة',
  'رسالة إلى اللغة العربية',
  'عبارة أدبية',
  'تأمل لغوي',
  'نص من إبداعي',
];

type BoardTab = 'all' | 'submissions' | 'comments';

export function SubmitView({
  approvedSubmissions,
  wordWall,
  onWordAdded,
  onWordLiked,
  onCertificateIssued,
  onSubmissionCreated,
  onBackHome,
}: SubmitViewProps) {
  const [fullName, setFullName] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SubmissionCategory>('خاطرة');
  const [content, setContent] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<SubmissionRecord | null>(null);
  const [issuingCert, setIssuingCert] = useState(false);
  const [copied, setCopied] = useState(false);

  // Full board state
  const [boardTab, setBoardTab] = useState<BoardTab>('all');
  const [filterCat, setFilterCat] = useState<'الكل' | SubmissionCategory>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Quick comment / word form inside the participation board
  const [commentWord, setCommentWord] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState('');

  const wordCount = countArabicWords(content);

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvedSubmissions.filter((sub) => {
      const catOk = filterCat === 'الكل' || sub.category === filterCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        sub.title.toLowerCase().includes(q) ||
        sub.fullName.toLowerCase().includes(q) ||
        sub.content.toLowerCase().includes(q) ||
        sub.category.toLowerCase().includes(q)
      );
    });
  }, [approvedSubmissions, filterCat, searchQuery]);

  const filteredComments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return wordWall;
    return wordWall.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.author.toLowerCase().includes(q) ||
        w.reason.toLowerCase().includes(q)
    );
  }, [wordWall, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToBoard = (tab: BoardTab = 'all') => {
    setBoardTab(tab);
    const el = document.getElementById('participation-board');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Simple bot honeypot trap
    if (honeypot.trim().length > 0) {
      setError('تعذر قبول الطلب.');
      return;
    }

    if (fullName.trim().length < 2) {
      setError('يُرجى كتابة الاسم الكامل (حرفين على الأقل).');
      return;
    }
    if (title.trim().length < 2) {
      setError('يُرجى كتابة عنوان لمشاركتك.');
      return;
    }
    if (content.trim().length < 20 || wordCount < 4) {
      setError('يُرجى كتابة نص إبداعي لا يقل عن 20 حرفاً و4 كلمات لإصدار المشاركة.');
      return;
    }
    if (hasInappropriateContent(`${fullName} ${title} ${content}`)) {
      setError('يُرجى تجنّب الروابط أو العبارات غير المناسبة في نص المشاركة.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createSubmission({
        fullName,
        title,
        category,
        content,
        wordCount,
      });
      setReceipt(created);
      setFullName('');
      setTitle('');
      setContent('');
      onSubmissionCreated(created);
    } catch (err) {
      console.error(err);
      setError('تعذّر حفظ المشاركة حالياً. يُرجى التحقق من الاتصال والمحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError('');
    const cleanedWord = commentWord.trim();
    if (cleanedWord.length < 2 || cleanedWord.length > 40) {
      setCommentError('يُرجى كتابة كلمة أو عنوان تعليق بين حرفين و40 حرفاً.');
      return;
    }
    if (hasInappropriateContent(`${cleanedWord} ${commentText} ${commentAuthor}`)) {
      setCommentError('يُرجى كتابة تعليق مناسب خالٍ من الروابط أو العبارات غير اللائقة.');
      return;
    }
    setCommentSubmitting(true);
    try {
      const added = await addWordWallEntry({
        word: cleanedWord,
        reason: commentText,
        author: commentAuthor,
      });
      onWordAdded(added);
      setCommentWord('');
      setCommentText('');
      setCommentAuthor('');
    } catch (err) {
      console.error(err);
      setCommentError('تعذّر إضافة التعليق حالياً، يُرجى المحاولة مجدداً.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleLikeComment = async (entry: WordWallRecord) => {
    onWordLiked(entry.id);
    if (entry.source === 'cloud') {
      await likeWordWallEntry(entry.id);
    }
  };

  const handleIssueCert = async () => {
    if (!receipt) return;
    setIssuingCert(true);
    setError('');
    try {
      const { cert } = await issueCertificateForSubmission(receipt);
      onCertificateIssued(cert);
    } catch (err) {
      console.error(err);
      setError('تعذّر إصدار الشهادة في هذه اللحظة. يُرجى المحاولة مجدداً.');
    } finally {
      setIssuingCert(false);
    }
  };

  const handleCopyCode = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.referenceCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="المشاركة المجتمعية المفتوحة"
        title="اترك أثرك بحروفك"
        subtitle={`مساحة مفتوحة لجميع الزوار دون الحاجة إلى حساب لكتابة إبداعاتهم وتعليقاتهم حول جمال العربية وشعار الاحتفال: «${FESTIVAL_META.theme}».`}
        onBackHome={onBackHome}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Submission Form */}
        <div className="lg:col-span-7">
          {receipt ? (
            <div className="bg-[#FDFBF6] border-2 border-[#B08A42] p-8 sm:p-10 animate-fade-up">
              <div className="flex items-center gap-3 text-[#4F5D3A] mb-4">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <span className="text-sm font-semibold">
                  تم استلام مشاركتك وحفظها بنجاح
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#6E2133] mb-3">
                شكراً لإبداعك يا {receipt.fullName}
              </h2>
              <p className="text-sm text-[#5C4F43] leading-relaxed mb-6">
                حُفظت مشاركتك بعنوان «{receipt.title}» وظهرت الآن في لوحة المشاركات والتعليقات أدناه. احتفظ برقم المشاركة الخاص بك:
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#DFD3C0] px-5 py-4 mb-6">
                <div>
                  <div className="text-xs text-[#817264]">رقم المشاركة الخاص بك</div>
                  <div className="font-mono text-xl font-semibold text-[#6E2133] mt-0.5" dir="ltr">
                    {receipt.referenceCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#EDE5D8] text-xs font-medium text-[#231B16] hover:border-[#B08A42] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'تم النسخ' : 'نسخ الرقم'}</span>
                </button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-[#6E2133]/10 border border-[#6E2133]/30 text-xs text-[#6E2133]">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  disabled={issuingCert}
                  onClick={handleIssueCert}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#6E2133] text-[#FBF8F3] text-sm font-semibold hover:bg-[#541625] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {issuingCert ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Award className="w-4 h-4" />
                  )}
                  <span>إصدار شهادة المشاركة الإلكترونية</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollToBoard('submissions')}
                  className="px-5 py-3 border border-[#4F5D3A] text-[#4F5D3A] text-sm font-medium hover:bg-[#4F5D3A]/10 cursor-pointer"
                >
                  مشاهدة مشاركتي في اللوحة
                </button>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="px-5 py-3 border border-[#B08A42] text-[#231B16] text-sm font-medium hover:bg-[#F5EFE6] cursor-pointer"
                >
                  إرسال مشاركة أخرى
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#DFD3C0] p-6 sm:p-10 space-y-6"
            >
              {/* Invisible honeypot */}
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#231B16] mb-2">
                    الاسم الكامل (سيظهر في الشهادة)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: سارة محمد العتيبي"
                    className="w-full px-4 py-3 text-sm bg-[#FBF8F3] border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#231B16] mb-2">
                    نوع المشاركة
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SubmissionCategory)}
                    className="w-full px-4 py-3 text-sm bg-[#FBF8F3] border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#231B16] mb-2">
                  عنوان المشاركة
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: حوار القلوب بلغة الضاد"
                  className="w-full px-4 py-3 text-sm bg-[#FBF8F3] border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#231B16]">
                    نص المشاركة الإبداعية
                  </label>
                  <span className="text-xs text-[#4F5D3A] tabular-nums">
                    عدد الكلمات: {wordCount}
                  </span>
                </div>
                <textarea
                  required
                  rows={8}
                  maxLength={4000}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="اكتب خاطرتك أو أبياتك أو رسالتك عن اللغة العربية والتنوع الثقافي والحوار والتفاهم..."
                  className="w-full px-4 py-3.5 text-base font-display leading-loose bg-[#FBF8F3] border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none resize-y"
                />
              </div>

              {error && (
                <div className="p-3.5 bg-[#6E2133]/10 border border-[#6E2133]/30 text-xs text-[#6E2133]">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#817264] max-w-sm">
                  الشهادة الإلكترونية مرتبطة حصراً بالمشاركة الكتابية المستوفية للشروط وتُمنح باسمك تلقائياً دون تكرار.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#6E2133] text-[#FBF8F3] text-sm font-semibold hover:bg-[#541625] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PenTool className="w-4 h-4" />
                  )}
                  <span>إرسال المشاركة</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Inspirational Guidelines Sidebar */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-[#F5EFE6] border border-[#DFD3C0] p-7">
            <h3 className="font-display text-2xl font-bold text-[#6E2133] mb-3">
              إلهام لكتابتك
            </h3>
            <p className="text-sm text-[#5C4F43] leading-relaxed mb-4">
              اختر فكرة قريبة من قلبك وعبّر عنها بلغة عربية أنيقة:
            </p>
            <ul className="space-y-2.5 text-sm text-[#231B16] list-disc pr-5">
              <li>كيف تجمع اللغة العربية بين ثقافات ولهجات متعددة؟</li>
              <li>رسالة وفاء ومحبة إلى لغة الضاد في يومها العالمي 2026.</li>
              <li>موقف إنساني جسّد أثر الكلمة الطيبة والحوار الهادف.</li>
              <li>كلمة عربية مفضلة لديك وما تحمله من معنى وإحساس.</li>
            </ul>
          </div>

          <div className="bg-white border border-[#EDE5D8] p-7">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-2xl font-bold text-[#231B16]">
                أحدث المشاركات
              </h3>
              <span className="text-xs text-[#4F5D3A] tabular-nums">
                {approvedSubmissions.length} مشاركة · {wordWall.length} تعليق
              </span>
            </div>
            <div className="space-y-5">
              {approvedSubmissions.slice(0, 3).map((sub) => (
                <div key={sub.id} className="pb-5 border-b border-[#EDE5D8] last:border-b-0 last:pb-0">
                  <div className="text-xs text-[#4F5D3A] mb-1">
                    {sub.category} · بقلم: {sub.fullName}
                  </div>
                  <div className="font-display text-xl font-bold text-[#6E2133]">
                    {sub.title}
                  </div>
                  <p className="mt-1.5 text-xs text-[#5C4F43] leading-relaxed line-clamp-3">
                    {sub.content}
                  </p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => scrollToBoard('all')}
              className="mt-5 w-full py-2.5 border border-[#B08A42] text-xs font-semibold text-[#6E2133] hover:bg-[#F5EFE6] transition-colors cursor-pointer"
            >
              عرض جميع المشاركات والتعليقات ({approvedSubmissions.length + wordWall.length})
            </button>
          </div>
        </aside>
      </div>

      {/* Full Public Participation & Comments Board */}
      <section
        id="participation-board"
        className="mt-16 pt-12 border-t border-[#DFD3C0] scroll-mt-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="text-xs font-semibold text-[#B08A42] tracking-wide mb-2">
              السجل التفاعلي الكامل
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#6E2133]">
              لوحة جميع المشاركات والتعليقات
            </h2>
            <p className="text-sm text-[#5C4F43] mt-2">
              تظهر هنا جميع الإبداعات الكتابية وتعليقات وكلمات الزوار ({approvedSubmissions.length} مشاركة كتابية و{wordWall.length} كلمة وتعليق).
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#817264] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالاسم أو العنوان أو الكلمة..."
              className="w-full pr-10 pl-4 py-2.5 text-sm bg-white border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
            />
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDE5D8] pb-4 mb-8">
          <div className="inline-flex flex-wrap bg-[#F5EFE6] p-1 border border-[#EDE5D8]">
            <button
              type="button"
              onClick={() => setBoardTab('all')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                boardTab === 'all'
                  ? 'bg-[#6E2133] text-[#FBF8F3]'
                  : 'text-[#5C4F43] hover:text-[#231B16]'
              }`}
            >
              الكل ({filteredSubmissions.length + filteredComments.length})
            </button>
            <button
              type="button"
              onClick={() => setBoardTab('submissions')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                boardTab === 'submissions'
                  ? 'bg-[#6E2133] text-[#FBF8F3]'
                  : 'text-[#5C4F43] hover:text-[#231B16]'
              }`}
            >
              المشاركات الكتابية ({filteredSubmissions.length})
            </button>
            <button
              type="button"
              onClick={() => setBoardTab('comments')}
              className={`px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                boardTab === 'comments'
                  ? 'bg-[#6E2133] text-[#FBF8F3]'
                  : 'text-[#5C4F43] hover:text-[#231B16]'
              }`}
            >
              التعليقات والكلمات ({filteredComments.length})
            </button>
          </div>

          {boardTab !== 'comments' && (
            <div className="flex flex-wrap gap-2">
              {(['الكل', ...CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilterCat(c)}
                  className={`px-3 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                    filterCat === c
                      ? 'bg-[#4F5D3A] text-[#FBF8F3] border-[#4F5D3A]'
                      : 'bg-white text-[#5C4F43] border-[#EDE5D8] hover:border-[#B08A42]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* All Written Submissions */}
        {(boardTab === 'all' || boardTab === 'submissions') && (
          <div className="mb-14">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#231B16] inline-flex items-center gap-2">
                <PenTool className="w-5 h-5 text-[#6E2133]" />
                <span>المشاركات الكتابية ({filteredSubmissions.length})</span>
              </h3>
            </div>

            {filteredSubmissions.length === 0 ? (
              <div className="bg-white border border-[#EDE5D8] p-10 text-center text-sm text-[#5C4F43]">
                لا توجد مشاركات مطابقة للبحث أو التصنيف المحدد.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSubmissions.map((sub) => {
                  const isLong = sub.content.length > 340;
                  const isExpanded = Boolean(expandedIds[sub.id]);
                  const shownText =
                    isLong && !isExpanded
                      ? `${sub.content.slice(0, 340).trim()}…`
                      : sub.content;

                  return (
                    <article
                      key={sub.id}
                      className="bg-white border border-[#EDE5D8] hover:border-[#B08A42] transition-colors p-7 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#817264] mb-3">
                          <span className="text-[#4F5D3A] font-semibold">
                            {sub.category}
                          </span>
                          <span
                            className={
                              sub.status === 'approved'
                                ? 'text-[#4F5D3A] font-medium'
                                : 'text-[#B08A42] font-medium'
                            }
                          >
                            {sub.status === 'approved' ? 'معتمدة' : 'مشاركة جديدة'}
                          </span>
                        </div>
                        <h4 className="font-display text-2xl font-bold text-[#6E2133] mb-3">
                          {sub.title}
                        </h4>
                        <p className="font-display text-lg text-[#231B16] leading-loose whitespace-pre-line">
                          {shownText}
                        </p>
                        {isLong && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(sub.id)}
                            className="mt-2 text-xs font-semibold text-[#6E2133] hover:underline cursor-pointer"
                          >
                            {isExpanded ? 'عرض أقل' : 'قراءة المشاركة كاملة'}
                          </button>
                        )}
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#EDE5D8] space-y-1.5 text-xs text-[#5C4F43]">
                        <div className="flex items-center justify-between gap-2">
                          <span>
                            بقلم: <strong className="text-[#231B16]">{sub.fullName}</strong>
                          </span>
                          <span className="tabular-nums">{sub.wordCount} كلمة</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#817264]">
                          <span>{formatArabicDate(sub.createdAtMs)}</span>
                          <span className="font-mono" dir="ltr">
                            {sub.referenceCode}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* All Comments & Word Wall Entries */}
        {(boardTab === 'all' || boardTab === 'comments') && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#231B16] inline-flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#4F5D3A]" />
                <span>تعليقات وكلمات الزوار ({filteredComments.length})</span>
              </h3>
            </div>

            {/* Quick Comment / Word Composer */}
            <form
              onSubmit={handleCommentSubmit}
              className="bg-[#FDFBF6] border border-[#DFD3C0] p-5 sm:p-6 mb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
            >
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#231B16] mb-1.5">
                  الكلمة أو العنوان *
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={commentWord}
                  onChange={(e) => setCommentWord(e.target.value)}
                  placeholder="مثال: لغة الجمال"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#231B16] mb-1.5">
                  اسمك (اختياري)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder="زائر محب للعربية"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-[#231B16] mb-1.5">
                  تعليقك أو سبب اختيارك
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="شاركنا شعورك أو تعليقك في اليوم العالمي..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={commentSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#4F5D3A] text-[#FBF8F3] text-sm font-semibold hover:bg-[#3F4B2E] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {commentSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>نشر</span>
                </button>
              </div>
              {commentError && (
                <div className="md:col-span-12 text-xs text-[#6E2133]">
                  {commentError}
                </div>
              )}
            </form>

            {filteredComments.length === 0 ? (
              <div className="bg-white border border-[#EDE5D8] p-10 text-center text-sm text-[#5C4F43]">
                لا توجد تعليقات مطابقة للبحث حالياً.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredComments.map((entry) => (
                  <article
                    key={entry.id}
                    className="bg-white border border-[#EDE5D8] p-6 flex flex-col justify-between hover:border-[#B08A42] transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h4 className="font-display text-3xl font-bold text-[#6E2133]">
                          {entry.word}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleLikeComment(entry)}
                          aria-label={`إعجاب بكلمة ${entry.word}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#EDE5D8] text-xs text-[#6E2133] hover:bg-[#6E2133] hover:text-[#FBF8F3] hover:border-[#6E2133] transition-colors shrink-0 cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{entry.likes}</span>
                        </button>
                      </div>
                      {entry.reason ? (
                        <p className="text-sm text-[#231B16] leading-relaxed">
                          {entry.reason}
                        </p>
                      ) : (
                        <p className="text-xs text-[#817264]">
                          كلمة مختارة للاحتفاء باللغة العربية.
                        </p>
                      )}
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#EDE5D8] flex items-center justify-between text-xs text-[#817264]">
                      <span>{entry.author || 'زائر محب للعربية'}</span>
                      <span>{formatArabicDate(entry.createdAtMs)}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
