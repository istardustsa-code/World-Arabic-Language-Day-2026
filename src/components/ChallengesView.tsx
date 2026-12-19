import { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { incrementStatCounter } from '../lib/festivalStore';
import { OrnamentHeader } from './OrnamentHeader';
import type { Difficulty, QuestionRecord } from '../types';

interface ChallengesViewProps {
  questions: QuestionRecord[];
  onGameCompleted: () => void;
  onBackHome: () => void;
}

export function ChallengesView({
  questions,
  onGameCompleted,
  onBackHome,
}: ChallengesViewProps) {
  const [level, setLevel] = useState<'الكل' | Difficulty>('سهل');
  const [useTimer, setUseTimer] = useState(true);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(25);
  const [finished, setFinished] = useState(false);

  const pool = useMemo(() => {
    if (level === 'الكل') return questions;
    return questions.filter((q) => q.difficulty === level);
  }, [questions, level]);

  const current = pool[index];

  useEffect(() => {
    if (!started || finished || !useTimer || picked !== null) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPicked(-1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [started, finished, useTimer, picked, index]);

  const startQuiz = (selectedLevel: 'الكل' | Difficulty) => {
    setLevel(selectedLevel);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setSecondsLeft(25);
    setFinished(false);
    setStarted(true);
  };

  const handleSelect = (optIdx: number) => {
    if (picked !== null || !current) return;
    setPicked(optIdx);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + (current.difficulty === 'صعب' ? 15 : current.difficulty === 'متوسط' ? 10 : 8));
    }
  };

  const handleNext = () => {
    if (index < pool.length - 1) {
      setIndex((i) => i + 1);
      setPicked(null);
      setSecondsLeft(25);
    } else {
      setFinished(true);
      void incrementStatCounter('totalGamesPlayed').then(onGameCompleted);
    }
  };

  const maxScore = useMemo(
    () =>
      pool.reduce(
        (sum, q) => sum + (q.difficulty === 'صعب' ? 15 : q.difficulty === 'متوسط' ? 10 : 8),
        0
      ),
    [pool]
  );

  const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="المسابقات التفاعلية"
        title="تحديات اللغة العربية"
        subtitle="اختبر معرفتك في النحو والصرف والإملاء والبلاغة والشعر والأمثال بثلاثة مستويات متدرجة."
        onBackHome={onBackHome}
      />

      {!started && (
        <div className="bg-white border border-[#DFD3C0] p-8 sm:p-10">
          <h2 className="font-display text-3xl font-bold text-[#231B16] mb-3">
            اختر مستوى التحدي
          </h2>
          <p className="text-sm text-[#5C4F43] mb-6">
            يُعرض سؤال واحد في كل مرة مع تصحيح فوري وشرح مختصر للإجابة. (المسابقات للمتعة والتعلم، بينما الشهادة الإلكترونية مخصصة لمن يرسل مشاركة كتابية في ركن اترك أثرك بحروفك).
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-7">
            {(['سهل', 'متوسط', 'صعب', 'الكل'] as const).map((lvl) => {
              const count = lvl === 'الكل' ? questions.length : questions.filter((q) => q.difficulty === lvl).length;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`p-4 border text-center transition-colors cursor-pointer ${
                    level === lvl
                      ? 'bg-[#6E2133] text-[#FBF8F3] border-[#6E2133]'
                      : 'bg-[#FBF8F3] text-[#231B16] border-[#EDE5D8] hover:border-[#B08A42]'
                  }`}
                >
                  <div className="font-display text-2xl font-bold">{lvl}</div>
                  <div
                    className={`text-xs mt-1 tabular-nums ${
                      level === lvl ? 'text-[#EDE5D8]' : 'text-[#817264]'
                    }`}
                  >
                    {count} سؤالاً
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#EDE5D8]">
            <label className="inline-flex items-center gap-2.5 text-sm text-[#231B16] cursor-pointer">
              <input
                type="checkbox"
                checked={useTimer}
                onChange={(e) => setUseTimer(e.target.checked)}
                className="accent-[#6E2133] w-4 h-4"
              />
              <span>تفعيل المؤقت الاختياري (25 ثانية لكل سؤال)</span>
            </label>

            <button
              type="button"
              onClick={() => startQuiz(level)}
              disabled={pool.length === 0}
              className="px-8 py-3 bg-[#6E2133] text-[#FBF8F3] text-sm font-semibold hover:bg-[#541625] transition-colors cursor-pointer disabled:opacity-50"
            >
              ابدأ التحدي الآن
            </button>
          </div>
        </div>
      )}

      {started && !finished && current && (
        <div className="bg-white border border-[#DFD3C0] p-6 sm:p-10 animate-fade-up">
          {/* Progress header */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C4F43] mb-4">
            <span>
              {current.category} · مستوى {current.difficulty}
            </span>
            <div className="flex items-center gap-4">
              {useTimer && (
                <span
                  className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                    secondsLeft <= 7 ? 'text-[#6E2133] font-bold' : 'text-[#4F5D3A]'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{secondsLeft}ث</span>
                </span>
              )}
              <span className="tabular-nums font-semibold text-[#6E2133]">
                النقاط: {score}
              </span>
              <span className="tabular-nums">
                {index + 1} / {pool.length}
              </span>
            </div>
          </div>

          <div className="w-full h-1.5 bg-[#EDE5D8] mb-8 overflow-hidden">
            <div
              className="h-full bg-[#B08A42] transition-all duration-300"
              style={{ width: `${((index + 1) / pool.length) * 100}%` }}
            />
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#231B16] leading-snug mb-7">
            {current.prompt}
          </h2>

          <div className="space-y-3">
            {current.options.map((opt, optIdx) => {
              const isCorrect = optIdx === current.correctIndex;
              const isPicked = picked === optIdx;
              let cls = 'bg-[#FBF8F3] border-[#EDE5D8] hover:border-[#B08A42] text-[#231B16]';
              if (picked !== null) {
                if (isCorrect) cls = 'bg-[#4F5D3A]/10 border-[#4F5D3A] text-[#231B16] font-semibold';
                else if (isPicked) cls = 'bg-[#6E2133]/10 border-[#6E2133] text-[#6E2133]';
              }
              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handleSelect(optIdx)}
                  className={`w-full text-right px-5 py-4 border text-sm sm:text-base transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span>{opt}</span>
                  {picked !== null && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-[#4F5D3A] shrink-0" />
                  )}
                  {picked !== null && isPicked && !isCorrect && (
                    <XCircle className="w-5 h-5 text-[#6E2133] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="mt-7 p-5 bg-[#F5EFE6] border border-[#DFD3C0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#6E2133] mb-1">
                  {picked === current.correctIndex
                    ? 'إجابة صحيحة! أحسنت'
                    : picked === -1
                    ? 'انتهى الوقت!'
                    : 'إجابة غير صحيحة'}
                </div>
                <p className="text-sm text-[#231B16] leading-relaxed">
                  {current.explanation}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold hover:bg-[#541625] shrink-0 cursor-pointer"
              >
                {index < pool.length - 1 ? 'السؤال التالي' : 'عرض النتيجة النهائية'}
              </button>
            </div>
          )}
        </div>
      )}

      {finished && (
        <div className="bg-[#FDFBF6] border-2 border-[#B08A42] p-10 text-center animate-fade-up">
          <Award className="w-14 h-14 text-[#B08A42] mx-auto mb-4 stroke-[1.5]" />
          <div className="text-xs text-[#4F5D3A] font-medium mb-2">
            نتيجة التحدي · مستوى {level}
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#6E2133] mb-3">
            {pct >= 85
              ? 'إتقان مبهر للغة الضاد!'
              : pct >= 60
              ? 'أداء متميز وواعد'
              : 'محاولة طيبة وبداية رائعة'}
          </h2>
          <p className="text-base text-[#231B16] tabular-nums mb-8">
            حصلت على <strong>{score}</strong> من أصل <strong>{maxScore}</strong> نقطة ({pct}%)
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => startQuiz(level)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#6E2133] text-[#FBF8F3] text-sm font-semibold hover:bg-[#541625] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة التحدي</span>
            </button>
            <button
              type="button"
              onClick={() => setStarted(false)}
              className="px-6 py-3 border border-[#B08A42] text-[#231B16] text-sm font-medium hover:bg-[#F5EFE6] cursor-pointer"
            >
              اختيار مستوى آخر
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
