import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import {
  ARABIC_GREETINGS,
  CULTURAL_THEMES,
  DIALECT_TERMS,
  FESTIVAL_IMAGES,
  FESTIVAL_META,
  INITIAL_PROVERBS,
} from '../data/festivalContent';
import { OrnamentHeader } from './OrnamentHeader';
import { SafeImage } from './SafeImage';

interface DiversityViewProps {
  onBackHome: () => void;
}

type DiversityTab = 'themes' | 'guessMeaning' | 'guessRegion' | 'proverbs' | 'greetings';

export function DiversityView({ onBackHome }: DiversityViewProps) {
  const [tab, setTab] = useState<DiversityTab>('themes');
  const [meaningIdx, setMeaningIdx] = useState(0);
  const [meaningPicked, setMeaningPicked] = useState<number | null>(null);
  const [meaningScore, setMeaningScore] = useState(0);

  const [regionIdx, setRegionIdx] = useState(0);
  const [regionPicked, setRegionPicked] = useState<number | null>(null);
  const [regionScore, setRegionScore] = useState(0);

  const currentMeaning = DIALECT_TERMS[meaningIdx];
  const currentRegion = DIALECT_TERMS[regionIdx];

  const handleMeaningAnswer = (optionIdx: number) => {
    if (meaningPicked !== null) return;
    setMeaningPicked(optionIdx);
    if (currentMeaning.options[optionIdx] === currentMeaning.meaning) {
      setMeaningScore((s) => s + 1);
    }
  };

  const handleRegionAnswer = (optionIdx: number) => {
    if (regionPicked !== null) return;
    setRegionPicked(optionIdx);
    if (currentRegion.regionOptions[optionIdx] === currentRegion.region) {
      setRegionScore((s) => s + 1);
    }
  };

  const tabs: { id: DiversityTab; label: string }[] = [
    { id: 'themes', label: 'التنوع الثقافي (5 محاور)' },
    { id: 'guessMeaning', label: 'خمّن معنى الكلمة' },
    { id: 'guessRegion', label: 'من أي بيئة عربية؟' },
    { id: 'proverbs', label: 'الأمثال العربية المشروحة' },
    { id: 'greetings', label: 'عبارات الترحيب' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="شعار الاحتفال لعام 2026"
        title="ركن التنوع الثقافي «لغتنا تجمعنا»"
        subtitle={FESTIVAL_META.diversityMessage}
        onBackHome={onBackHome}
      />

      {/* Cultural Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-[#DFD3C0] bg-white mb-10 overflow-hidden items-stretch">
        <div className="lg:col-span-5 min-h-[240px]">
          <SafeImage
            src={FESTIVAL_IMAGES.diversity}
            alt="أقواس عربية ترمز للتنوع الثقافي والحوار"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-8 flex flex-col justify-center bg-[#F5EFE6]">
          <div className="text-xs font-medium text-[#4F5D3A] mb-2">
            رسالة اليوم العالمي للغة العربية 2026
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#6E2133] leading-snug">
            «{FESTIVAL_META.diversityMessage}»
          </h2>
          <p className="mt-4 text-sm text-[#5C4F43] leading-relaxed max-w-2xl">
            يحتفي هذا الركن بجمال التنوع اللغوي والثقافي في العالم العربي، من مفردات الخليج والجزيرة العربية والشام ووادي النيل إلى المغرب العربي والعراق والسودان واليمن، مؤكداً أن هذا الثراء يجمعنا تحت مظلة الفصحى الواحدة.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#EDE5D8] pb-4 mb-8">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium transition-colors border cursor-pointer ${
              tab === t.id
                ? 'bg-[#6E2133] text-[#FBF8F3] border-[#6E2133]'
                : 'bg-white text-[#5C4F43] border-[#EDE5D8] hover:border-[#B08A42]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'themes' && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CULTURAL_THEMES.map((theme, idx) => (
              <div
                key={theme.id}
                className="bg-white border border-[#EDE5D8] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono text-[#B08A42] mb-2">
                    {String(idx + 1).padStart(2, '0')} · محور ثقافي
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#231B16] mb-1">
                    {theme.title}
                  </h3>
                  <div className="text-xs text-[#4F5D3A] mb-3">{theme.subtitle}</div>
                  <p className="text-sm text-[#5C4F43] leading-relaxed">
                    {theme.summary}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#EDE5D8] font-display italic text-base text-[#6E2133]">
                  «{theme.insight}»
                </div>
              </div>
            ))}
          </div>

          {/* Fusha vs Regional Equivalence Table */}
          <div className="bg-white border border-[#EDE5D8] overflow-x-auto">
            <div className="px-6 py-4 border-b border-[#EDE5D8] bg-[#F5EFE6]">
              <h3 className="font-display text-2xl font-bold text-[#231B16]">
                كلمات عربية متنوعة ومقابلها الفصيح
              </h3>
            </div>
            <table className="w-full text-right text-sm">
              <thead className="border-b border-[#EDE5D8] text-xs text-[#5C4F43]">
                <tr>
                  <th className="py-3 px-6 font-semibold">المفردة</th>
                  <th className="py-3 px-6 font-semibold">البيئة العربية</th>
                  <th className="py-3 px-6 font-semibold">المعنى</th>
                  <th className="py-3 px-6 font-semibold">المقابل الفصيح</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE5D8]">
                {DIALECT_TERMS.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FBF8F3]">
                    <td className="py-3.5 px-6 font-display text-xl font-bold text-[#6E2133]">
                      {item.term}
                    </td>
                    <td className="py-3.5 px-6 text-[#4F5D3A]">{item.region}</td>
                    <td className="py-3.5 px-6 text-[#5C4F43]">{item.meaning}</td>
                    <td className="py-3.5 px-6 text-[#231B16] font-medium">{item.fusha}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'guessMeaning' && (
        <div className="max-w-2xl mx-auto bg-white border border-[#DFD3C0] p-8">
          <div className="flex items-center justify-between text-xs text-[#5C4F43] mb-6">
            <span>نشاط: خمّن معنى الكلمة</span>
            <span className="tabular-nums font-medium text-[#6E2133]">
              السؤال {meaningIdx + 1} / {DIALECT_TERMS.length} · النقاط: {meaningScore}
            </span>
          </div>

          <div className="text-center py-4">
            <div className="text-xs text-[#4F5D3A] mb-2">
              من بيئة: {currentMeaning.region}
            </div>
            <div className="font-display text-5xl font-bold text-[#6E2133]">
              «{currentMeaning.term}»
            </div>
            <p className="text-sm text-[#5C4F43] mt-3">
              ما المعنى الأقرب لهذه المفردة العربية المتداولة؟
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 mt-6">
            {currentMeaning.options.map((opt, idx) => {
              const isCorrect = opt === currentMeaning.meaning;
              const isPicked = meaningPicked === idx;
              let style = 'bg-[#FBF8F3] border-[#EDE5D8] hover:border-[#B08A42] text-[#231B16]';
              if (meaningPicked !== null) {
                if (isCorrect) style = 'bg-[#4F5D3A]/10 border-[#4F5D3A] text-[#231B16] font-semibold';
                else if (isPicked) style = 'bg-[#6E2133]/10 border-[#6E2133] text-[#6E2133]';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={meaningPicked !== null}
                  onClick={() => handleMeaningAnswer(idx)}
                  className={`w-full text-right px-5 py-3.5 border text-sm transition-colors flex items-center justify-between cursor-pointer disabled:cursor-default ${style}`}
                >
                  <span>{opt}</span>
                  {meaningPicked !== null && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-[#4F5D3A] shrink-0" />
                  )}
                  {meaningPicked !== null && isPicked && !isCorrect && (
                    <XCircle className="w-4 h-4 text-[#6E2133] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {meaningPicked !== null && (
            <div className="mt-6 pt-5 border-t border-[#EDE5D8] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-[#5C4F43]">
                المقابل الفصيح: <strong className="text-[#231B16]">{currentMeaning.fusha}</strong>
              </div>
              {meaningIdx < DIALECT_TERMS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setMeaningIdx((i) => i + 1);
                    setMeaningPicked(null);
                  }}
                  className="px-5 py-2 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold hover:bg-[#541625] cursor-pointer"
                >
                  المفردة التالية
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMeaningIdx(0);
                    setMeaningPicked(null);
                    setMeaningScore(0);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#4F5D3A] text-[#FBF8F3] text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة النشاط</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'guessRegion' && (
        <div className="max-w-2xl mx-auto bg-white border border-[#DFD3C0] p-8">
          <div className="flex items-center justify-between text-xs text-[#5C4F43] mb-6">
            <span>نشاط: من أي بلد أو بيئة تشتهر هذه المفردة؟</span>
            <span className="tabular-nums font-medium text-[#6E2133]">
              السؤال {regionIdx + 1} / {DIALECT_TERMS.length} · النقاط: {regionScore}
            </span>
          </div>

          <div className="text-center py-4">
            <div className="font-display text-5xl font-bold text-[#6E2133]">
              «{currentRegion.term}»
            </div>
            <p className="text-sm text-[#5C4F43] mt-3">
              معناها: {currentRegion.meaning}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            {currentRegion.regionOptions.map((opt, idx) => {
              const isCorrect = opt === currentRegion.region;
              const isPicked = regionPicked === idx;
              let style = 'bg-[#FBF8F3] border-[#EDE5D8] hover:border-[#B08A42] text-[#231B16]';
              if (regionPicked !== null) {
                if (isCorrect) style = 'bg-[#4F5D3A]/10 border-[#4F5D3A] text-[#231B16] font-semibold';
                else if (isPicked) style = 'bg-[#6E2133]/10 border-[#6E2133] text-[#6E2133]';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={regionPicked !== null}
                  onClick={() => handleRegionAnswer(idx)}
                  className={`w-full text-center px-4 py-3.5 border text-sm transition-colors cursor-pointer disabled:cursor-default ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {regionPicked !== null && (
            <div className="mt-6 pt-5 border-t border-[#EDE5D8] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-[#4F5D3A] font-medium">
                الإجابة الصحيحة: {currentRegion.region}
              </div>
              {regionIdx < DIALECT_TERMS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setRegionIdx((i) => i + 1);
                    setRegionPicked(null);
                  }}
                  className="px-5 py-2 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold cursor-pointer"
                >
                  التالي
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setRegionIdx(0);
                    setRegionPicked(null);
                    setRegionScore(0);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#4F5D3A] text-[#FBF8F3] text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة التحدي</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'proverbs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {INITIAL_PROVERBS.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#EDE5D8] p-6 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#6E2133] mb-3 leading-snug">
                  «{item.proverb}»
                </h3>
                <p className="text-sm text-[#231B16] leading-relaxed">
                  {item.meaning}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#EDE5D8] text-xs text-[#817264]">
                {item.origin}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'greetings' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ARABIC_GREETINGS.map((gr) => (
            <div
              key={gr.id}
              className="bg-white border border-[#EDE5D8] p-6 text-center hover:border-[#B08A42] transition-colors"
            >
              <div className="text-xs text-[#4F5D3A] mb-3">{gr.region}</div>
              <div className="font-display text-2xl font-bold text-[#6E2133] mb-3">
                {gr.phrase}
              </div>
              <p className="text-xs text-[#5C4F43] leading-relaxed">{gr.meaning}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
