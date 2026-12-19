import { useState } from 'react';
import { Award, CheckCircle2, Copy, Loader2, PenTool } from 'lucide-react';
import { FESTIVAL_META } from '../data/festivalContent';
import { createSubmission, issueCertificateForSubmission } from '../lib/festivalStore';
import { countArabicWords, hasInappropriateContent } from '../lib/moderation';
import { OrnamentHeader } from './OrnamentHeader';
import type {
  CertificateRecord,
  SubmissionCategory,
  SubmissionRecord,
} from '../types';

interface SubmitViewProps {
  approvedSubmissions: SubmissionRecord[];
  onCertificateIssued: (cert: CertificateRecord) => void;
  onSubmissionCreated: () => void;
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

export function SubmitView({
  approvedSubmissions,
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

  const wordCount = countArabicWords(content);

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
      onSubmissionCreated();
    } catch (err) {
      console.error(err);
      setError('تعذّر حفظ المشاركة حالياً. يُرجى التحقق من الاتصال والمحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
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
        subtitle={`مساحة مفتوحة لجميع الزوار دون الحاجة إلى حساب لكتابة إبداعاتهم حول جمال العربية وشعار الاحتفال: «${FESTIVAL_META.theme}».`}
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
                حُفظت مشاركتك بعنوان «{receipt.title}» وستظهر في معرض الإبداعات بعد مراجعتها واعتمادها من الإدارة. احتفظ برقم المشاركة الخاص بك:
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
            <h3 className="font-display text-2xl font-bold text-[#231B16] mb-4">
              مشاركات معتمدة ملهمة
            </h3>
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
          </div>
        </aside>
      </div>
    </div>
  );
}
