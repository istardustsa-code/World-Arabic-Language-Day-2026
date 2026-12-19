import { useState } from 'react';
import { Award, CheckCircle2, Download, Loader2, Search, ShieldCheck } from 'lucide-react';
import { FESTIVAL_META } from '../data/festivalContent';
import { downloadCertificatePdf } from '../lib/certificatePdf';
import { verifyCertificateByCode } from '../lib/festivalStore';
import { formatArabicDate } from '../lib/moderation';
import { OrnamentHeader } from './OrnamentHeader';
import type { CertificateRecord, SectionId } from '../types';

interface CertificatesViewProps {
  activeCertificate: CertificateRecord | null;
  onSelectCertificate: (cert: CertificateRecord) => void;
  onNavigate: (id: SectionId) => void;
  onBackHome: () => void;
}

export function CertificatesView({
  activeCertificate,
  onSelectCertificate,
  onNavigate,
  onBackHome,
}: CertificatesViewProps) {
  const [lookupCode, setLookupCode] = useState('');
  const [checking, setChecking] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [verifiedCert, setVerifiedCert] = useState<CertificateRecord | null>(null);
  const [downloading, setDownloading] = useState(false);

  const displayedCert = verifiedCert || activeCertificate;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setVerifiedCert(null);
    if (!lookupCode.trim()) {
      setLookupError('يُرجى إدخال رقم التحقق الخاص بالشهادة أو رقم المشاركة.');
      return;
    }
    setChecking(true);
    try {
      const found = await verifyCertificateByCode(lookupCode);
      if (!found) {
        setLookupError('لم يُعثر على شهادة مطابقة لهذا الرقم. تأكد من إدخال الرمز الصحيح.');
      } else {
        setVerifiedCert(found);
        onSelectCertificate(found);
      }
    } catch {
      setLookupError('تعذر إتمام عملية التحقق حالياً، حاول مجدداً.');
    } finally {
      setChecking(false);
    }
  };

  const handleDownloadPdf = async (cert: CertificateRecord) => {
    setDownloading(true);
    try {
      await downloadCertificatePdf(cert);
    } catch (err) {
      console.error(err);
      setLookupError('تعذّر تصدير ملف PDF، يُرجى المحاولة مجدداً.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="التوثيق والتقدير"
        title="نظام الشهادات الإلكترونية"
        subtitle="تُصدر شهادة المشاركة والإبداع اللغوي حصرياً لكل من أرسل مشاركة كتابية في ركن «اترك أثرك بحروفك» وتُربط برقم تحقق فريد."
        onBackHome={onBackHome}
      />

      {/* Strict Issuance Policy Notice */}
      <div className="bg-[#F5EFE6] border border-[#DFD3C0] p-6 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#4F5D3A] shrink-0 mt-0.5" />
          <p className="text-sm text-[#231B16] leading-relaxed">
            لا تُمنح الشهادة لمجرد تصفح المنصة أو حل المسابقات؛ بل ترتبط آلياً برقم مشاركة كتابية حقيقية لمنع التكرار أو التزوير.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('submit')}
          className="px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold hover:bg-[#541625] shrink-0 cursor-pointer"
        >
          أرسل مشاركتك لإصدار شهادتك
        </button>
      </div>

      {/* Verification Lookup */}
      <form
        onSubmit={handleVerify}
        className="bg-white border border-[#EDE5D8] p-6 mb-10"
      >
        <label className="block text-sm font-semibold text-[#231B16] mb-3">
          التحقق من صحة شهادة عبر رقمها المرجعي
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            dir="ltr"
            value={lookupCode}
            onChange={(e) => setLookupCode(e.target.value)}
            placeholder="CERT-2026-XXXXXXXX or SUB2026-XXXXXXXX"
            className="flex-1 px-4 py-3 font-mono text-sm bg-[#FBF8F3] border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none text-left"
          />
          <button
            type="submit"
            disabled={checking}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#4F5D3A] text-[#FBF8F3] text-sm font-semibold hover:bg-[#3f4b2e] cursor-pointer disabled:opacity-60"
          >
            {checking ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>تحقق الآن</span>
          </button>
        </div>
        {lookupError && (
          <p className="mt-3 text-xs text-[#6E2133]">{lookupError}</p>
        )}
        {verifiedCert && (
          <div className="mt-3 inline-flex items-center gap-2 text-xs text-[#4F5D3A] font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>الشهادة موثّقة وصحيحة في سجل المنصة الرسمي.</span>
          </div>
        )}
      </form>

      {/* A4 Landscape Certificate Live Preview */}
      {displayedCert ? (
        <div className="space-y-6 animate-fade-up">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm font-medium text-[#231B16]">
              معاينة الشهادة ·{' '}
              <span className="font-mono text-[#6E2133]" dir="ltr">
                {displayedCert.verificationCode}
              </span>
            </div>
            <button
              type="button"
              disabled={downloading}
              onClick={() => handleDownloadPdf(displayedCert)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#6E2133] text-[#FBF8F3] text-sm font-semibold hover:bg-[#541625] transition-colors cursor-pointer disabled:opacity-60"
            >
              {downloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>تحميل الشهادة بصيغة PDF (A4 أفقي)</span>
            </button>
          </div>

          <div className="aspect-[297/210] w-full bg-[#FDFBF6] border-8 border-[#6E2133] p-3 sm:p-5 shadow-lg relative overflow-hidden lattice-pattern">
            <div className="w-full h-full border-2 border-[#B08A42] p-4 sm:p-8 flex flex-col justify-between text-center relative">
              <div>
                <div className="text-[10px] sm:text-xs font-semibold text-[#4F5D3A]">
                  اليوم العالمي للغة العربية 2026 · منصة «{FESTIVAL_META.title}»
                </div>
                <div className="ornament-rule my-2 sm:my-3 max-w-[180px] mx-auto" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-4xl lg:text-5xl font-bold text-[#6E2133]">
                  شهادة مشاركة وإبداع لغوي
                </h2>
                <p className="mt-1 sm:mt-3 text-[10px] sm:text-sm text-[#5C4F43]">
                  تُمنح هذه الشهادة بكل فخر وتقدير إلى
                </p>
              </div>

              <div className="my-2">
                <div className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-[#231B16]">
                  {displayedCert.participantName}
                </div>
                <div className="w-32 sm:w-64 h-[1.5px] bg-[#B08A42] mx-auto my-2 sm:my-3" />
                <p className="text-[10px] sm:text-sm text-[#3B3029] max-w-2xl mx-auto leading-relaxed">
                  تقديراً لمشاركته وإبداعه في الاحتفاء باليوم العالمي للغة العربية 2026، تحت شعار: «{FESTIVAL_META.theme}».
                </p>
                <div className="font-display text-xs sm:text-lg font-bold text-[#6E2133] mt-1 sm:mt-2">
                  عن مشاركته ({displayedCert.category}): «{displayedCert.submissionTitle}»
                </div>
              </div>

              <div>
                <div className="grid grid-cols-3 items-end gap-2 mt-2">
                  <div>
                    <div className="text-[9px] sm:text-xs text-[#5C4F43]">معلمة اللغة العربية</div>
                    <div className="font-display italic font-bold text-sm sm:text-2xl text-[#6E2133]">
                      {FESTIVAL_META.teacherName}
                    </div>
                    <div className="w-20 sm:w-36 h-[1px] bg-[#B08A42] mx-auto mt-1" />
                  </div>
                  <div className="flex justify-center">
                    <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-full bg-[#6E2133] border-2 border-[#B08A42] flex items-center justify-center text-[#FBF8F3] font-display font-bold text-lg sm:text-3xl shadow-sm">
                      ض
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] sm:text-xs text-[#5C4F43]">مديرة المدرسة</div>
                    <div className="font-display italic font-bold text-sm sm:text-2xl text-[#6E2133]">
                      {FESTIVAL_META.principalName}
                    </div>
                    <div className="w-20 sm:w-36 h-[1px] bg-[#B08A42] mx-auto mt-1" />
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-[#EDE5D8] flex items-center justify-between text-[8px] sm:text-[11px] text-[#6E6053]">
                  <span>التاريخ: {formatArabicDate(displayedCert.issuedAtMs)}</span>
                  <span className="font-mono" dir="ltr">
                    {displayedCert.verificationCode}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#EDE5D8] p-12 text-center">
          <Award className="w-12 h-12 text-[#B08A42]/70 mx-auto mb-4 stroke-[1.4]" />
          <h3 className="font-display text-2xl font-bold text-[#231B16] mb-2">
            لا توجد شهادة محددة للمعاينة بعد
          </h3>
          <p className="text-sm text-[#5C4F43] max-w-md mx-auto">
            أرسل مشاركتك الإبداعية أولاً في ركن «اترك أثرك بحروفك» لتصدر شهادتك فوراً، أو أدخل رقم التحقق أعلاه لمعاينة شهادة صادرة.
          </p>
        </div>
      )}
    </div>
  );
}
