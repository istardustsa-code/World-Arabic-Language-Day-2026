import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Gamepad2,
  Globe2,
  Images,
  Loader2,
  MessageSquareHeart,
  Newspaper,
  PenTool,
  ScrollText,
  Sparkles,
  SquareStop,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  FESTIVAL_IMAGES,
  FESTIVAL_META,
  ROTATING_SLOGANS,
} from '../data/festivalContent';
import { speakArabic, stopArabicSpeech, type ArabicVoiceName } from '../lib/audio';
import { SafeImage } from './SafeImage';
import type {
  PlatformStatsRecord,
  PoemRecord,
  SectionId,
  WordOfDayRecord,
} from '../types';

interface HomeViewProps {
  stats: PlatformStatsRecord;
  poems: PoemRecord[];
  wordOfDay: WordOfDayRecord;
  approvedCount: number;
  onNavigate: (id: SectionId) => void;
}

const FLOATING_LETTERS = [
  { char: 'ض', top: '12%', right: '8%', size: 'text-7xl', dur: '11s', delay: '0s' },
  { char: 'ع', top: '26%', left: '6%', size: 'text-8xl', dur: '13s', delay: '1.2s' },
  { char: 'ق', bottom: '18%', right: '14%', size: 'text-6xl', dur: '10s', delay: '0.6s' },
  { char: 'ن', bottom: '22%', left: '16%', size: 'text-7xl', dur: '12s', delay: '1.8s' },
  { char: 'م', top: '48%', right: '4%', size: 'text-6xl', dur: '14s', delay: '2.2s' },
  { char: 'ب', top: '10%', left: '24%', size: 'text-5xl', dur: '9s', delay: '0.9s' },
];

export function HomeView({
  stats,
  poems,
  wordOfDay,
  approvedCount,
  onNavigate,
}: HomeViewProps) {
  const [sloganIndex, setSloganIndex] = useState(0);
  const [verseIndex, setVerseIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [voice, setVoice] = useState<ArabicVoiceName>('Charon');
  const [audioMsg, setAudioMsg] = useState('');

  const featuredPoems = poems.slice(0, 6);
  const currentPoem = featuredPoems[verseIndex] || poems[0];

  useEffect(() => {
    const sloganTimer = window.setInterval(() => {
      setSloganIndex((prev) => (prev + 1) % ROTATING_SLOGANS.length);
    }, 5200);
    return () => window.clearInterval(sloganTimer);
  }, []);

  useEffect(() => {
    return () => stopArabicSpeech();
  }, []);

  const handleToggleSpeech = () => {
    if (!currentPoem) return;
    setAudioMsg('');
    if (isSpeaking || isLoadingAudio) {
      stopArabicSpeech();
      setIsSpeaking(false);
      setIsLoadingAudio(false);
      return;
    }
    const text = `${currentPoem.sadr} .. ${currentPoem.ajuz}. للشاعر ${currentPoem.poet}.`;
    void speakArabic(text, {
      style: 'verse',
      voice,
      onLoading: (loading) => setIsLoadingAudio(loading),
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);
        setIsLoadingAudio(false);
      },
      onError: (err) => {
        setIsSpeaking(false);
        setIsLoadingAudio(false);
        setAudioMsg(err);
      },
    });
  };

  const handleNextVerse = () => {
    stopArabicSpeech();
    setIsSpeaking(false);
    setIsLoadingAudio(false);
    setAudioMsg('');
    setVerseIndex((prev) => (prev + 1) % Math.max(1, featuredPoems.length));
  };

  const portals: {
    id: SectionId;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string;
  }[] = [
    { id: 'discover', title: 'اكتشف جمال العربية', desc: 'موسوعة تفاعلية تضم 30 معلومة لغوية وتاريخية وكلمات نادرة.', icon: BookOpen, accent: 'text-[#6E2133]' },
    { id: 'diversity', title: 'لغتنا تجمعنا', desc: 'ركن التنوع الثقافي، اللهجات، الأمثال المشروحة، وألعاب التخمين.', icon: Globe2, accent: 'text-[#4F5D3A]' },
    { id: 'poetry', title: 'ديوان الشعر العربي', desc: 'روائع موثّقة النسبة وإلقاء صوتي وفقرة أكمل البيت الشعري.', icon: ScrollText, accent: 'text-[#6E2133]' },
    { id: 'news', title: 'أخبار اللغة العربية', desc: 'مستجدات حقيقية وموثقة من اليونسكو والمجامع اللغوية.', icon: Newspaper, accent: 'text-[#B08A42]' },
    { id: 'challenges', title: 'تحديات اللغة العربية', desc: 'مسابقات لغوية تفاعلية بثلاثة مستويات ونظام نقاط ومؤقت.', icon: Sparkles, accent: 'text-[#6E2133]' },
    { id: 'memory', title: 'ذاكرة الحروف والكلمات', desc: 'لعبة مطابقة بطاقات حقيقية تجمع المترادفات والأضداد والأمثال.', icon: Gamepad2, accent: 'text-[#4F5D3A]' },
    { id: 'letters', title: 'رحلة الحرف العربي', desc: 'استكشف جميع الحروف الـ28 بأشكالها وجمالياتها الفنية.', icon: Wand2, accent: 'text-[#B08A42]' },
    { id: 'submit', title: 'اترك أثرك بحروفك', desc: 'مساحة مفتوحة لإرسال إبداعك والحصول على رقم مشاركة فريد.', icon: PenTool, accent: 'text-[#6E2133]' },
    { id: 'certificates', title: 'الشهادات الإلكترونية', desc: 'إصدار شهادة PDF فاخرة ومعتمدة لكل مشاركة كتابية والتحقق منها.', icon: Award, accent: 'text-[#B08A42]' },
    { id: 'gallery', title: 'معرض المشاركات والفعاليات', desc: 'صور الاحتفال، الخط العربي، وأعمال الطالبات المعتمدة.', icon: Images, accent: 'text-[#4F5D3A]' },
    { id: 'wordwall', title: 'جدار الكلمات', desc: 'سحابة تفاعلية حية لأجمل الكلمات التي يحبها زوار المنصة.', icon: MessageSquareHeart, accent: 'text-[#6E2133]' },
    { id: 'wordofday', title: 'كلمة اليوم', desc: 'كلمة عربية متجددة يومياً بمعناها ومرادفها وأصلها.', icon: BookOpen, accent: 'text-[#4F5D3A]' },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* HERO OPENING */}
      <section className="relative lattice-pattern border-b border-[#EDE5D8]">
        {/* Subtle floating Arabic letters */}
        <div
          className="pointer-events-none select-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          {FLOATING_LETTERS.map((item, idx) => (
            <span
              key={idx}
              style={{
                top: item.top,
                bottom: item.bottom,
                left: item.left,
                right: item.right,
                ['--float-duration' as string]: item.dur,
                ['--float-delay' as string]: item.delay,
              }}
              className={`animate-float-letter absolute font-display font-bold text-[#B08A42]/20 ${item.size}`}
            >
              {item.char}
            </span>
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4F5D3A] mb-4">
                <span>اليوم العالمي للغة العربية</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{FESTIVAL_META.date}</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-[#6E2133] leading-[1.15] [text-wrap:balance]">
                {FESTIVAL_META.title}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#231B16] font-medium leading-relaxed max-w-2xl">
                {FESTIVAL_META.heroStatement}
              </p>

              {/* Prominent 2026 Theme Display */}
              <div className="mt-6 py-4 px-5 bg-[#F5EFE6] border border-[#DFD3C0] max-w-2xl">
                <div className="text-xs font-medium text-[#4F5D3A] mb-1">
                  شعار الاحتفال لعام 2026
                </div>
                <div className="font-display text-xl sm:text-2xl text-[#6E2133] font-bold">
                  «{FESTIVAL_META.theme}»
                </div>
              </div>

              {/* Rotating inspirational slogan */}
              <div
                key={sloganIndex}
                className="mt-5 text-sm text-[#5C4F43] min-h-[24px] animate-fade-up"
              >
                {ROTATING_SLOGANS[sloganIndex]}
              </div>

              {/* Credits */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#5C4F43]">
                <span>
                  معلمة اللغة العربية:{' '}
                  <strong className="text-[#231B16] font-semibold">
                    {FESTIVAL_META.teacherName}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-[#B08A42]">
                  ·
                </span>
                <span>
                  مديرة المدرسة:{' '}
                  <strong className="text-[#231B16] font-semibold">
                    {FESTIVAL_META.principalName}
                  </strong>
                </span>
              </div>

              {/* Primary CTA */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('discover')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#6E2133] text-[#FBF8F3] text-sm font-semibold hover:bg-[#541625] transition-all cursor-pointer shadow-sm"
                >
                  <span>ابدأ رحلتك مع العربية</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('submit')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#B08A42] text-[#231B16] text-sm font-medium hover:bg-[#F5EFE6] transition-colors cursor-pointer"
                >
                  <span>اترك أثرك بحروفك</span>
                </button>
              </div>
            </div>

            {/* Hero Visual Column */}
            <div className="lg:col-span-5 flex">
              <div className="w-full relative overflow-hidden border border-[#DFD3C0] bg-[#EDE5D8] shadow-sm min-h-[320px] lg:min-h-full">
                <SafeImage
                  src={FESTIVAL_IMAGES.hero}
                  alt="قاعة الاحتفاء باليوم العالمي للغة العربية 2026"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#231B16]/75 via-[#231B16]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-[#FBF8F3]">
                  <div className="text-xs text-[#D7BE83]">مهرجان رقمي مفتوح للجميع</div>
                  <div className="font-display text-xl mt-0.5">
                    ثقافة · شعر · ألعاب · شهادات معتمدة
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE METRICS STRIP (Full-width row below hero) */}
      <section className="bg-white border-b border-[#EDE5D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <div className="font-display text-3xl sm:text-4xl font-bold text-[#6E2133] tabular-nums">
                {stats.totalVisits + 1}
              </div>
              <div className="text-xs text-[#5C4F43] mt-1">زيارة للمنصة</div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl font-bold text-[#4F5D3A] tabular-nums">
                {stats.totalSubmissions + approvedCount}
              </div>
              <div className="text-xs text-[#5C4F43] mt-1">مشاركة إبداعية</div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl font-bold text-[#B08A42] tabular-nums">
                {stats.totalCertificates}
              </div>
              <div className="text-xs text-[#5C4F43] mt-1">شهادة إلكترونية صادرة</div>
            </div>
            <div>
              <div className="font-display text-3xl sm:text-4xl font-bold text-[#231B16] tabular-nums">
                {stats.totalGamesPlayed}
              </div>
              <div className="text-xs text-[#5C4F43] mt-1">جولة تحدٍّ وذاكرة</div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED VERSE WITH AUDIO RECITATION + WORD OF DAY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Poetic Verse Showcase */}
          {currentPoem && (
            <div className="lg:col-span-7 bg-[#231B16] text-[#FBF8F3] p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-4 text-xs text-[#D7BE83] mb-6">
                  <span>بيت من ديوان العربية · {currentPoem.era}</span>
                  <button
                    type="button"
                    onClick={handleNextVerse}
                    className="hover:underline text-[#FBF8F3]/85 cursor-pointer"
                  >
                    بيت آخر
                  </button>
                </div>

                <div
                  key={currentPoem.id}
                  className="font-display text-2xl sm:text-3xl lg:text-[34px] leading-[1.85] text-center py-4 animate-fade-up"
                >
                  <div>{currentPoem.sadr}</div>
                  <div className="text-[#E5CFA0] mt-2">{currentPoem.ajuz}</div>
                </div>

                <div className="ornament-rule my-5 max-w-xs mx-auto" aria-hidden="true" />

                <div className="text-center text-sm text-[#CFC2AF]">
                  {currentPoem.poet} · {currentPoem.title}
                </div>
              </div>

              <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B08A42] text-[#231B16] text-xs font-semibold hover:bg-[#D7BE83] transition-colors cursor-pointer"
                >
                  {isLoadingAudio ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جارٍ تجهيز الإلقاء الفصيح...</span>
                    </>
                  ) : isSpeaking ? (
                    <>
                      <SquareStop className="w-4 h-4" />
                      <span>إيقاف الإلقاء الصوتي</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span>استمع إلى الإلقاء الفصيح</span>
                    </>
                  )}
                </button>
                <div className="inline-flex border border-[#D7BE83]/40 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      stopArabicSpeech();
                      setIsSpeaking(false);
                      setIsLoadingAudio(false);
                      setVoice('Charon');
                    }}
                    className={`px-2.5 py-1.5 cursor-pointer transition-colors ${
                      voice === 'Charon'
                        ? 'bg-[#D7BE83] text-[#231B16] font-semibold'
                        : 'text-[#EDE5D8] hover:text-[#D7BE83]'
                    }`}
                  >
                    صوت جهوري
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopArabicSpeech();
                      setIsSpeaking(false);
                      setIsLoadingAudio(false);
                      setVoice('Kore');
                    }}
                    className={`px-2.5 py-1.5 cursor-pointer transition-colors ${
                      voice === 'Kore'
                        ? 'bg-[#D7BE83] text-[#231B16] font-semibold'
                        : 'text-[#EDE5D8] hover:text-[#D7BE83]'
                    }`}
                  >
                    صوت دافئ
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('poetry')}
                  className="text-xs text-[#EDE5D8] hover:text-[#D7BE83] underline underline-offset-4 cursor-pointer"
                >
                  تصفح الديوان كاملاً
                </button>
              </div>
              {audioMsg && (
                <p className="relative z-10 mt-3 text-center text-xs text-[#D7BE83]">
                  {audioMsg}
                </p>
              )}
            </div>
          )}

          {/* Word of the Day Spotlight */}
          <div className="lg:col-span-5 bg-white border border-[#EDE5D8] p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-[#4F5D3A] mb-3">
                كلمة اليوم · {wordOfDay.dateKey || FESTIVAL_META.date}
              </div>
              <div className="font-display text-5xl font-bold text-[#6E2133] mb-4">
                {wordOfDay.word}
              </div>
              <p className="text-sm text-[#231B16] leading-relaxed mb-4">
                {wordOfDay.meaning}
              </p>
              <div className="space-y-2 text-xs text-[#5C4F43] pt-4 border-t border-[#EDE5D8]">
                <div>
                  <strong className="text-[#231B16]">المرادف:</strong> {wordOfDay.synonym}
                </div>
                <div>
                  <strong className="text-[#231B16]">الضد:</strong> {wordOfDay.antonym}
                </div>
                <div className="pt-1 italic font-display text-base text-[#4F5D3A]">
                  «{wordOfDay.example}»
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('wordofday')}
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#6E2133] hover:gap-3 transition-all cursor-pointer"
            >
              <span>استكشف أرشيف كلمة اليوم</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* CURATED PORTAL DIRECTORY (All 12 Sections) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EDE5D8] pb-5">
          <div>
            <div className="text-xs font-medium text-[#4F5D3A] mb-1">
              رحلة ثقافية متكاملة
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#231B16]">
              أقسام منصة بحروفنا نرتقي
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5C4F43] max-w-md">
            جميع الأقسام متاحة للزوار دون الحاجة إلى تسجيل حساب، تصفح وتفاعل وشارك إبداعك.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {portals.map((portal) => {
            const Icon = portal.icon;
            return (
              <button
                key={portal.id}
                type="button"
                onClick={() => onNavigate(portal.id)}
                className="group text-right bg-white border border-[#EDE5D8] hover:border-[#B08A42] p-6 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <Icon className={`w-5 h-5 mb-4 stroke-[1.6] ${portal.accent}`} />
                  <h3 className="font-display text-2xl font-bold text-[#231B16] group-hover:text-[#6E2133] transition-colors">
                    {portal.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#5C4F43] leading-relaxed">
                    {portal.desc}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#817264] group-hover:text-[#6E2133] transition-colors">
                  <span>الدخول إلى القسم</span>
                  <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
