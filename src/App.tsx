import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_APPROVED_SUBMISSIONS,
  INITIAL_FACTS,
  INITIAL_GALLERY,
  INITIAL_MEMORY_PAIRS,
  INITIAL_NEWS,
  INITIAL_POEMS,
  INITIAL_QUESTIONS,
  INITIAL_WORD_WALL,
  INITIAL_WORDS_OF_DAY,
} from './data/festivalContent';
import { testConnection } from './lib/firebase';
import {
  fetchApprovedSubmissions,
  fetchFacts,
  fetchGallery,
  fetchMemoryPairs,
  fetchNews,
  fetchPlatformStats,
  fetchPoems,
  fetchQuestions,
  fetchWordWall,
  fetchWordsOfDay,
  incrementStatCounter,
} from './lib/festivalStore';
import { AdminView } from './components/AdminView';
import { CertificatesView } from './components/CertificatesView';
import { ChallengesView } from './components/ChallengesView';
import { DiscoverView } from './components/DiscoverView';
import { DiversityView } from './components/DiversityView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { GalleryView } from './components/GalleryView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { LetterJourneyView } from './components/LetterJourneyView';
import { MemoryGameView } from './components/MemoryGameView';
import { NewsView } from './components/NewsView';
import { PoetryView } from './components/PoetryView';
import { SubmitView } from './components/SubmitView';
import { WordOfDayView } from './components/WordOfDayView';
import { WordWallView } from './components/WordWallView';
import type {
  CertificateRecord,
  FactRecord,
  GalleryItemRecord,
  MemoryPairRecord,
  NewsRecord,
  PlatformStatsRecord,
  PoemRecord,
  QuestionRecord,
  SectionId,
  SubmissionRecord,
  WordOfDayRecord,
  WordWallRecord,
} from './types';

function FestivalApp() {
  const [section, setSection] = useState<SectionId>('home');
  const [toast, setToast] = useState('');

  const [stats, setStats] = useState<PlatformStatsRecord>({
    totalVisits: 0,
    totalGamesPlayed: 0,
    totalSubmissions: 0,
    totalCertificates: 0,
  });
  const [news, setNews] = useState<NewsRecord[]>(INITIAL_NEWS);
  const [poems, setPoems] = useState<PoemRecord[]>(INITIAL_POEMS);
  const [facts, setFacts] = useState<FactRecord[]>(INITIAL_FACTS);
  const [questions, setQuestions] = useState<QuestionRecord[]>(INITIAL_QUESTIONS);
  const [memoryPairs, setMemoryPairs] = useState<MemoryPairRecord[]>(INITIAL_MEMORY_PAIRS);
  const [gallery, setGallery] = useState<GalleryItemRecord[]>(INITIAL_GALLERY);
  const [approvedSubmissions, setApprovedSubmissions] = useState<SubmissionRecord[]>(
    INITIAL_APPROVED_SUBMISSIONS
  );
  const [wordWall, setWordWall] = useState<WordWallRecord[]>(INITIAL_WORD_WALL);
  const [wordsOfDay, setWordsOfDay] = useState<WordOfDayRecord[]>(INITIAL_WORDS_OF_DAY);
  const [activeCertificate, setActiveCertificate] = useState<CertificateRecord | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3200);
  }, []);

  const refreshPublicData = useCallback(async () => {
    const [
      s,
      n,
      p,
      f,
      q,
      m,
      g,
      subs,
      ww,
      wod,
    ] = await Promise.all([
      fetchPlatformStats(),
      fetchNews(),
      fetchPoems(),
      fetchFacts(),
      fetchQuestions(),
      fetchMemoryPairs(),
      fetchGallery(),
      fetchApprovedSubmissions(),
      fetchWordWall(),
      fetchWordsOfDay(),
    ]);
    setStats(s);
    setNews(n);
    setPoems(p);
    setFacts(f);
    setQuestions(q);
    setMemoryPairs(m);
    setGallery(g);
    setApprovedSubmissions(subs);
    setWordWall(ww);
    setWordsOfDay(wod);
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshPublicData();

    // Increment visit counter once per browser session
    const key = 'arabic_day_2026_visited';
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        void incrementStatCounter('totalVisits').then(() => {
          setStats((prev) => ({ ...prev, totalVisits: prev.totalVisits + 1 }));
        });
      }
    } catch {
      // Ignore storage errors inside restricted frames
    }
  }, [refreshPublicData]);

  const handleNavigate = useCallback((id: SectionId) => {
    setSection(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    const shareData = {
      title: 'بحروفنا نرتقي | اليوم العالمي للغة العربية 2026',
      text: 'شاركنا الاحتفاء باليوم العالمي للغة العربية 2026 تحت شعار: اللغة العربية والتنوع الثقافي: الاحتفاء بالحوار والتفاهم.',
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        showToast('تم نسخ رابط المنصة لمشاركته مع الجميع.');
      }
    } catch {
      showToast('يمكنك نسخ رابط الصفحة من شريط المتصفح ومشاركته.');
    }
  }, [showToast]);

  const todayKey = new Date().toISOString().slice(0, 10);
  const currentWordOfDay =
    wordsOfDay.find((w) => w.dateKey === todayKey) || wordsOfDay[0];

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#FBF8F3] text-[#231B16]">
      <Header
        activeSection={section}
        onNavigate={handleNavigate}
        onShare={handleShare}
      />

      <main className="flex-1">
        {section === 'home' && (
          <HomeView
            stats={stats}
            poems={poems}
            wordOfDay={currentWordOfDay}
            approvedCount={approvedSubmissions.length}
            onNavigate={handleNavigate}
          />
        )}
        {section === 'discover' && (
          <DiscoverView facts={facts} onBackHome={() => handleNavigate('home')} />
        )}
        {section === 'diversity' && (
          <DiversityView onBackHome={() => handleNavigate('home')} />
        )}
        {section === 'poetry' && (
          <PoetryView poems={poems} onBackHome={() => handleNavigate('home')} />
        )}
        {section === 'news' && (
          <NewsView news={news} onBackHome={() => handleNavigate('home')} />
        )}
        {section === 'challenges' && (
          <ChallengesView
            questions={questions}
            onGameCompleted={() =>
              setStats((prev) => ({ ...prev, totalGamesPlayed: prev.totalGamesPlayed + 1 }))
            }
            onBackHome={() => handleNavigate('home')}
          />
        )}
        {section === 'memory' && (
          <MemoryGameView
            pairs={memoryPairs}
            onGameCompleted={() =>
              setStats((prev) => ({ ...prev, totalGamesPlayed: prev.totalGamesPlayed + 1 }))
            }
            onBackHome={() => handleNavigate('home')}
          />
        )}
        {section === 'letters' && (
          <LetterJourneyView onBackHome={() => handleNavigate('home')} />
        )}
        {section === 'wordofday' && (
          <WordOfDayView words={wordsOfDay} onBackHome={() => handleNavigate('home')} />
        )}
        {section === 'submit' && (
          <SubmitView
            approvedSubmissions={approvedSubmissions}
            wordWall={wordWall}
            onWordAdded={(entry) => {
              setWordWall((prev) => [entry, ...prev]);
              showToast('تمت إضافة تعليقك إلى لوحة المشاركات.');
            }}
            onWordLiked={(id) =>
              setWordWall((prev) =>
                prev.map((w) => (w.id === id ? { ...w, likes: w.likes + 1 } : w))
              )
            }
            onSubmissionCreated={(created) => {
              setApprovedSubmissions((prev) => [
                created,
                ...prev.filter((s) => s.id !== created.id),
              ]);
              setStats((prev) => ({ ...prev, totalSubmissions: prev.totalSubmissions + 1 }));
              showToast('تم استلام مشاركتك وظهرت الآن في لوحة المشاركات.');
            }}
            onCertificateIssued={(cert) => {
              setActiveCertificate(cert);
              setStats((prev) => ({ ...prev, totalCertificates: prev.totalCertificates + 1 }));
              handleNavigate('certificates');
              showToast('تم إصدار شهادتك الإلكترونية بنجاح.');
            }}
            onBackHome={() => handleNavigate('home')}
          />
        )}
        {section === 'certificates' && (
          <CertificatesView
            activeCertificate={activeCertificate}
            onSelectCertificate={setActiveCertificate}
            onNavigate={handleNavigate}
            onBackHome={() => handleNavigate('home')}
          />
        )}
        {section === 'gallery' && (
          <GalleryView
            items={gallery}
            approvedSubmissions={approvedSubmissions}
            onBackHome={() => handleNavigate('home')}
          />
        )}
        {section === 'wordwall' && (
          <WordWallView
            words={wordWall}
            onWordAdded={(entry) => {
              setWordWall((prev) => [entry, ...prev]);
              showToast('تمت إضافة كلمتك إلى الجدار الجماعي.');
            }}
            onWordLiked={(id) =>
              setWordWall((prev) =>
                prev.map((w) => (w.id === id ? { ...w, likes: w.likes + 1 } : w))
              )
            }
            onBackHome={() => handleNavigate('home')}
          />
        )}
        {section === 'admin' && (
          <AdminView
            stats={stats}
            news={news}
            poems={poems}
            facts={facts}
            questions={questions}
            memoryPairs={memoryPairs}
            gallery={gallery}
            wordWall={wordWall}
            wordsOfDay={wordsOfDay}
            onRefreshPublicData={refreshPublicData}
            onBackHome={() => handleNavigate('home')}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} onShare={handleShare} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#231B16] text-[#FBF8F3] border border-[#B08A42] px-6 py-3 text-sm shadow-xl animate-fade-up"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FestivalApp />
    </ErrorBoundary>
  );
}
