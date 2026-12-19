import { useEffect, useMemo, useState } from 'react';
import { Award, Clock, RotateCcw } from 'lucide-react';
import { incrementStatCounter } from '../lib/festivalStore';
import { OrnamentHeader } from './OrnamentHeader';
import type { MemoryPairRecord } from '../types';

interface MemoryGameViewProps {
  pairs: MemoryPairRecord[];
  onGameCompleted: () => void;
  onBackHome: () => void;
}

interface CardTile {
  uid: string;
  pairId: string;
  label: string;
  kind: MemoryPairRecord['type'];
  flipped: boolean;
  matched: boolean;
}

function buildDeck(pairs: MemoryPairRecord[], pairCount: number): CardTile[] {
  const chosen = pairs.slice(0, pairCount);
  const tiles: CardTile[] = [];
  for (const p of chosen) {
    tiles.push({
      uid: `${p.id}-a`,
      pairId: p.id,
      label: p.first,
      kind: p.type,
      flipped: false,
      matched: false,
    });
    tiles.push({
      uid: `${p.id}-b`,
      pairId: p.id,
      label: p.second,
      kind: p.type,
      flipped: false,
      matched: false,
    });
  }
  // Fisher-Yates shuffle
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  return tiles;
}

export function MemoryGameView({
  pairs,
  onGameCompleted,
  onBackHome,
}: MemoryGameViewProps) {
  const [difficulty, setDifficulty] = useState<'سهل' | 'متوسط' | 'شامل'>('سهل');
  const [pairFilter, setPairFilter] = useState<'الكل' | MemoryPairRecord['type']>('الكل');
  const [cards, setCards] = useState<CardTile[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);
  const [recentMatchId, setRecentMatchId] = useState<string | null>(null);

  const availablePairs = useMemo(() => {
    const byType =
      pairFilter === 'الكل' ? pairs : pairs.filter((p) => p.type === pairFilter);
    if (byType.length >= 4) return byType;
    return pairs;
  }, [pairs, pairFilter]);

  const targetCount = difficulty === 'سهل' ? 6 : difficulty === 'متوسط' ? 8 : Math.min(12, availablePairs.length);

  const startNewGame = (count = targetCount, pool = availablePairs) => {
    setCards(buildDeck(pool, Math.min(count, pool.length)));
    setSelected([]);
    setLocked(false);
    setMoves(0);
    setMatches(0);
    setSeconds(0);
    setWon(false);
    setRecentMatchId(null);
  };

  useEffect(() => {
    startNewGame(targetCount, availablePairs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, pairFilter, pairs.length]);

  useEffect(() => {
    if (won || cards.length === 0) return;
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [won, cards.length]);

  const totalPairs = Math.floor(cards.length / 2);

  const handleCardClick = (uid: string) => {
    if (locked || won) return;
    const target = cards.find((c) => c.uid === uid);
    if (!target || target.flipped || target.matched) return;

    const updated = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextSelected = [...selected, uid];
    setCards(updated);
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      setLocked(true);
      setMoves((m) => m + 1);
      const first = updated.find((c) => c.uid === nextSelected[0])!;
      const second = updated.find((c) => c.uid === nextSelected[1])!;

      if (first.pairId === second.pairId) {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.pairId === first.pairId ? { ...c, matched: true, flipped: true } : c
            )
          );
          setRecentMatchId(first.pairId);
          const nextMatches = matches + 1;
          setMatches(nextMatches);
          setSelected([]);
          setLocked(false);
          if (nextMatches === totalPairs) {
            setWon(true);
            void incrementStatCounter('totalGamesPlayed').then(onGameCompleted);
          }
        }, 380);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              nextSelected.includes(c.uid) ? { ...c, flipped: false } : c
            )
          );
          setSelected([]);
          setLocked(false);
        }, 850);
      }
    }
  };

  const score = Math.max(100, totalPairs * 120 - moves * 8 - seconds * 2);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="التعلم باللعب"
        title="لعبة ذاكرة الحروف والكلمات"
        subtitle="اكشف البطاقات المتطابقة لتصل الكلمة بمعناها، أو الكلمة بضدها، أو الحرف بشكله، أو المثل بتكملته."
        onBackHome={onBackHome}
      />

      {/* Controls Bar */}
      <div className="bg-white border border-[#EDE5D8] p-5 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['سهل', 'متوسط', 'شامل'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDifficulty(lvl)}
              className={`px-4 py-2 text-xs font-semibold border cursor-pointer transition-colors ${
                difficulty === lvl
                  ? 'bg-[#6E2133] text-[#FBF8F3] border-[#6E2133]'
                  : 'bg-[#FBF8F3] text-[#5C4F43] border-[#EDE5D8] hover:border-[#B08A42]'
              }`}
            >
              {lvl === 'سهل' ? 'سهل (6 أزواج)' : lvl === 'متوسط' ? 'متوسط (8 أزواج)' : 'شامل (12 زوجاً)'}
            </button>
          ))}

          <select
            value={pairFilter}
            onChange={(e) => setPairFilter(e.target.value as 'الكل' | MemoryPairRecord['type'])}
            aria-label="نوع الأزواج"
            className="px-3 py-2 text-xs bg-[#FBF8F3] border border-[#EDE5D8] text-[#231B16] focus:outline-none focus:border-[#6E2133]"
          >
            <option value="الكل">كل الأنواع</option>
            <option value="معنى">الكلمة ومعناها</option>
            <option value="ضد">الكلمة وضدها</option>
            <option value="حرف">الحرف وشكله</option>
            <option value="مثل">المثل وتكملته</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-[#5C4F43]">
          <span className="tabular-nums">
            المحاولات: <strong className="text-[#231B16]">{moves}</strong>
          </span>
          <span className="tabular-nums">
            التطابق: <strong className="text-[#4F5D3A]">{matches} / {totalPairs}</strong>
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums font-mono">
            <Clock className="w-3.5 h-3.5" />
            <span>{seconds}ث</span>
          </span>
          <button
            type="button"
            onClick={() => startNewGame(targetCount, availablePairs)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#B08A42] text-[#231B16] font-medium hover:bg-[#F5EFE6] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة اللعب</span>
          </button>
        </div>
      </div>

      {won && (
        <div className="mb-8 bg-[#FDFBF6] border-2 border-[#B08A42] p-8 text-center animate-fade-up">
          <Award className="w-12 h-12 text-[#B08A42] mx-auto mb-3 stroke-[1.5]" />
          <h2 className="font-display text-4xl font-bold text-[#6E2133]">
            أحسنت! أتممت جميع البطاقات بنجاح
          </h2>
          <p className="mt-2 text-sm text-[#231B16] tabular-nums">
            أنهيت الجولة في <strong>{moves}</strong> محاولة خلال <strong>{seconds}</strong> ثانية · النقاط: <strong>{score}</strong>
          </p>
          <button
            type="button"
            onClick={() => startNewGame(targetCount, availablePairs)}
            className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-sm font-semibold hover:bg-[#541625] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>جولة جديدة</span>
          </button>
        </div>
      )}

      {/* Game Board */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const isRevealed = card.flipped || card.matched;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(card.uid)}
              className={`memory-card-perspective h-32 sm:h-36 w-full cursor-pointer focus:outline-none ${
                recentMatchId === card.pairId && card.matched ? 'animate-match-pop' : ''
              }`}
              aria-label={isRevealed ? card.label : 'بطاقة مقلوبة'}
            >
              <div className={`memory-card-inner relative w-full h-full ${isRevealed ? 'is-flipped' : ''}`}>
                {/* Card Front (face down) */}
                <div className="memory-card-face absolute inset-0 bg-[#6E2133] border-2 border-[#B08A42]/70 flex flex-col items-center justify-center text-[#FBF8F3] shadow-sm hover:bg-[#541625] transition-colors">
                  <div className="w-10 h-10 border border-[#D7BE83]/50 rotate-45 flex items-center justify-center">
                    <span className="-rotate-45 font-display text-2xl text-[#E5CFA0]">
                      ض
                    </span>
                  </div>
                </div>

                {/* Card Back (face up) */}
                <div
                  className={`memory-card-face memory-card-back absolute inset-0 border-2 p-3 flex flex-col items-center justify-center text-center shadow-sm ${
                    card.matched
                      ? 'bg-[#4F5D3A]/10 border-[#4F5D3A] text-[#231B16]'
                      : 'bg-white border-[#B08A42] text-[#231B16]'
                  }`}
                >
                  <span className="text-[10px] text-[#817264] mb-1.5">
                    {card.kind}
                  </span>
                  <span className="font-display text-xl sm:text-2xl font-bold leading-snug text-[#6E2133]">
                    {card.label}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
