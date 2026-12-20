import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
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
} from '../data/festivalContent';
import {
  certCodeToSubmissionId,
  generateReferenceCode,
  sanitizeExternalUrl,
  submissionIdToCertCode,
} from './moderation';
import type {
  CertificateRecord,
  FactRecord,
  GalleryItemRecord,
  MemoryPairRecord,
  NewsRecord,
  PlatformStatsRecord,
  PoemRecord,
  QuestionRecord,
  SubmissionCategory,
  SubmissionRecord,
  WordOfDayRecord,
  WordWallRecord,
} from '../types';

function toMillis(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export async function incrementStatCounter(
  field: keyof PlatformStatsRecord
): Promise<void> {
  const ref = doc(db, 'stats', 'counters');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const initial: PlatformStatsRecord = {
        totalVisits: 0,
        totalGamesPlayed: 0,
        totalSubmissions: 0,
        totalCertificates: 0,
      };
      initial[field] = 1;
      await setDoc(ref, initial);
    } else {
      await updateDoc(ref, { [field]: increment(1) });
    }
  } catch (error) {
    // Non-blocking for public counters so UX stays uninterrupted
    console.warn('Stats counter update skipped:', error);
  }
}

export async function fetchPlatformStats(): Promise<PlatformStatsRecord> {
  try {
    const snap = await getDoc(doc(db, 'stats', 'counters'));
    if (!snap.exists()) {
      return {
        totalVisits: 0,
        totalGamesPlayed: 0,
        totalSubmissions: 0,
        totalCertificates: 0,
      };
    }
    const d = snap.data();
    return {
      totalVisits: Number(d.totalVisits || 0),
      totalGamesPlayed: Number(d.totalGamesPlayed || 0),
      totalSubmissions: Number(d.totalSubmissions || 0),
      totalCertificates: Number(d.totalCertificates || 0),
    };
  } catch {
    return {
      totalVisits: 0,
      totalGamesPlayed: 0,
      totalSubmissions: 0,
      totalCertificates: 0,
    };
  }
}

/* ==================== SUBMISSIONS ==================== */
export async function createSubmission(input: {
  fullName: string;
  title: string;
  category: SubmissionCategory;
  content: string;
  wordCount: number;
}): Promise<SubmissionRecord> {
  const referenceCode = generateReferenceCode('SUB2026');
  const path = `submissions/${referenceCode}`;
  try {
    await setDoc(doc(db, 'submissions', referenceCode), {
      fullName: input.fullName.trim().slice(0, 100),
      title: input.title.trim().slice(0, 140),
      category: input.category,
      content: input.content.trim().slice(0, 4000),
      wordCount: Math.max(3, Math.min(1200, Math.round(input.wordCount))),
      status: 'pending',
      referenceCode,
      createdAt: serverTimestamp(),
    });
    void incrementStatCounter('totalSubmissions');
    return {
      id: referenceCode,
      referenceCode,
      fullName: input.fullName.trim(),
      title: input.title.trim(),
      category: input.category,
      content: input.content.trim(),
      wordCount: input.wordCount,
      status: 'pending',
      createdAtMs: Date.now(),
      source: 'cloud',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchApprovedSubmissions(): Promise<SubmissionRecord[]> {
  try {
    const q = query(
      collection(db, 'submissions'),
      where('status', 'in', ['approved', 'pending']),
      limit(200)
    );
    const snap = await getDocs(q);
    const cloud: SubmissionRecord[] = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          fullName: String(data.fullName || ''),
          title: String(data.title || ''),
          category: data.category as SubmissionCategory,
          content: String(data.content || ''),
          wordCount: Number(data.wordCount || 0),
          status: (data.status === 'pending' ? 'pending' : 'approved') as SubmissionRecord['status'],
          referenceCode: String(data.referenceCode || d.id),
          createdAtMs: toMillis(data.createdAt),
          source: 'cloud' as const,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
    return [...cloud, ...INITIAL_APPROVED_SUBMISSIONS];
  } catch (error) {
    console.warn('Loading public submissions fallback:', error);
    return INITIAL_APPROVED_SUBMISSIONS;
  }
}

export async function fetchAllSubmissionsAdmin(): Promise<SubmissionRecord[]> {
  const path = 'submissions';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        fullName: String(data.fullName || ''),
        title: String(data.title || ''),
        category: data.category as SubmissionCategory,
        content: String(data.content || ''),
        wordCount: Number(data.wordCount || 0),
        status: data.status as SubmissionRecord['status'],
        referenceCode: String(data.referenceCode || d.id),
        createdAtMs: toMillis(data.createdAt),
        source: 'cloud',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateSubmissionStatusAdmin(
  id: string,
  status: 'approved' | 'rejected' | 'pending'
): Promise<void> {
  const path = `submissions/${id}`;
  try {
    await updateDoc(doc(db, 'submissions', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSubmissionAdmin(id: string): Promise<void> {
  const path = `submissions/${id}`;
  try {
    await deleteDoc(doc(db, 'submissions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ==================== CERTIFICATES ==================== */
export async function issueCertificateForSubmission(
  submission: SubmissionRecord
): Promise<{ cert: CertificateRecord; alreadyExisted: boolean }> {
  const certId = submission.id;
  const verificationCode = submissionIdToCertCode(certId);
  const path = `certificates/${certId}`;

  try {
    const existing = await getDoc(doc(db, 'certificates', certId));
    if (existing.exists()) {
      const d = existing.data();
      return {
        alreadyExisted: true,
        cert: {
          id: existing.id,
          submissionId: String(d.submissionId),
          participantName: String(d.participantName),
          submissionTitle: String(d.submissionTitle),
          category: String(d.category),
          verificationCode: String(d.verificationCode),
          issuedAtMs: toMillis(d.issuedAt),
        },
      };
    }

    await setDoc(doc(db, 'certificates', certId), {
      submissionId: certId,
      participantName: submission.fullName.trim().slice(0, 100),
      submissionTitle: submission.title.trim().slice(0, 140),
      category: submission.category.slice(0, 60),
      verificationCode,
      issuedAt: serverTimestamp(),
    });
    void incrementStatCounter('totalCertificates');

    return {
      alreadyExisted: false,
      cert: {
        id: certId,
        submissionId: certId,
        participantName: submission.fullName,
        submissionTitle: submission.title,
        category: submission.category,
        verificationCode,
        issuedAtMs: Date.now(),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function verifyCertificateByCode(
  rawCode: string
): Promise<CertificateRecord | null> {
  const submissionId = certCodeToSubmissionId(rawCode);
  if (!/^SUB2026-[A-Z0-9]{6,10}$/.test(submissionId)) {
    return null;
  }
  try {
    const snap = await getDoc(doc(db, 'certificates', submissionId));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      id: snap.id,
      submissionId: String(d.submissionId),
      participantName: String(d.participantName),
      submissionTitle: String(d.submissionTitle),
      category: String(d.category),
      verificationCode: String(d.verificationCode),
      issuedAtMs: toMillis(d.issuedAt),
    };
  } catch (error) {
    console.warn('Certificate verification error:', error);
    return null;
  }
}

export async function fetchAllCertificatesAdmin(): Promise<CertificateRecord[]> {
  const path = 'certificates';
  try {
    const q = query(collection(db, path), orderBy('issuedAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        submissionId: String(data.submissionId),
        participantName: String(data.participantName),
        submissionTitle: String(data.submissionTitle),
        category: String(data.category),
        verificationCode: String(data.verificationCode),
        issuedAtMs: toMillis(data.issuedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/* ==================== NEWS ==================== */
export async function fetchNews(): Promise<NewsRecord[]> {
  try {
    const q = query(collection(db, 'news'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    const cloud: NewsRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        summary: String(data.summary || ''),
        category: String(data.category || ''),
        sourceName: String(data.sourceName || ''),
        sourceUrl: String(data.sourceUrl || ''),
        publishedDate: String(data.publishedDate || ''),
        source: 'cloud',
      };
    });
    return [...cloud, ...INITIAL_NEWS.map((n) => ({ ...n, source: 'seed' as const }))];
  } catch {
    return INITIAL_NEWS.map((n) => ({ ...n, source: 'seed' as const }));
  }
}

export async function saveNewsAdmin(item: Omit<NewsRecord, 'id' | 'source'>, existingId?: string): Promise<string> {
  const safeUrl = sanitizeExternalUrl(item.sourceUrl);
  if (!safeUrl) throw new Error('رابط المصدر يجب أن يبدأ بـ https:// أو http://');
  const id = existingId || `news-${Date.now()}`;
  const path = `news/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'news', id), {
        title: item.title.trim().slice(0, 200),
        summary: item.summary.trim().slice(0, 800),
        category: item.category.trim().slice(0, 80),
        sourceName: item.sourceName.trim().slice(0, 120),
        sourceUrl: safeUrl,
        publishedDate: item.publishedDate.trim().slice(0, 40),
      });
    } else {
      await setDoc(doc(db, 'news', id), {
        title: item.title.trim().slice(0, 200),
        summary: item.summary.trim().slice(0, 800),
        category: item.category.trim().slice(0, 80),
        sourceName: item.sourceName.trim().slice(0, 120),
        sourceUrl: safeUrl,
        publishedDate: item.publishedDate.trim().slice(0, 40),
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteNewsAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'news', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `news/${id}`);
  }
}

/* ==================== POEMS ==================== */
export async function fetchPoems(): Promise<PoemRecord[]> {
  try {
    const q = query(collection(db, 'poems'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    const cloud: PoemRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        poet: String(data.poet || ''),
        poetBio: String(data.poetBio || ''),
        era: String(data.era || ''),
        category: String(data.category || ''),
        sadr: String(data.sadr || ''),
        ajuz: String(data.ajuz || ''),
        verses: String(data.verses || ''),
        source: 'cloud',
      };
    });
    return [...cloud, ...INITIAL_POEMS.map((p) => ({ ...p, source: 'seed' as const }))];
  } catch {
    return INITIAL_POEMS.map((p) => ({ ...p, source: 'seed' as const }));
  }
}

export async function savePoemAdmin(item: Omit<PoemRecord, 'id' | 'source'>, existingId?: string): Promise<string> {
  const id = existingId || `poem-${Date.now()}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'poems', id), {
        title: item.title.trim().slice(0, 140),
        poet: item.poet.trim().slice(0, 100),
        poetBio: item.poetBio.trim().slice(0, 400),
        era: item.era.trim().slice(0, 60),
        category: item.category.trim().slice(0, 60),
        sadr: item.sadr.trim().slice(0, 240),
        ajuz: item.ajuz.trim().slice(0, 240),
        verses: item.verses.trim().slice(0, 2500),
      });
    } else {
      await setDoc(doc(db, 'poems', id), {
        title: item.title.trim().slice(0, 140),
        poet: item.poet.trim().slice(0, 100),
        poetBio: item.poetBio.trim().slice(0, 400),
        era: item.era.trim().slice(0, 60),
        category: item.category.trim().slice(0, 60),
        sadr: item.sadr.trim().slice(0, 240),
        ajuz: item.ajuz.trim().slice(0, 240),
        verses: item.verses.trim().slice(0, 2500),
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `poems/${id}`);
  }
}

export async function deletePoemAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'poems', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `poems/${id}`);
  }
}

/* ==================== FACTS ==================== */
export async function fetchFacts(): Promise<FactRecord[]> {
  try {
    const q = query(collection(db, 'facts'), orderBy('createdAt', 'desc'), limit(80));
    const snap = await getDocs(q);
    const cloud: FactRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        body: String(data.body || ''),
        category: String(data.category || ''),
        source: 'cloud',
      };
    });
    return [...cloud, ...INITIAL_FACTS.map((f) => ({ ...f, source: 'seed' as const }))];
  } catch {
    return INITIAL_FACTS.map((f) => ({ ...f, source: 'seed' as const }));
  }
}

export async function saveFactAdmin(item: Omit<FactRecord, 'id' | 'source'>): Promise<string> {
  const id = `fact-${Date.now()}`;
  try {
    await setDoc(doc(db, 'facts', id), {
      title: item.title.trim().slice(0, 140),
      body: item.body.trim().slice(0, 900),
      category: item.category.trim().slice(0, 80),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `facts/${id}`);
  }
}

export async function deleteFactAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'facts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `facts/${id}`);
  }
}

/* ==================== QUESTIONS ==================== */
export async function fetchQuestions(): Promise<QuestionRecord[]> {
  try {
    const q = query(collection(db, 'questions'), orderBy('createdAt', 'desc'), limit(80));
    const snap = await getDocs(q);
    const cloud: QuestionRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        prompt: String(data.prompt || ''),
        category: String(data.category || ''),
        difficulty: data.difficulty as QuestionRecord['difficulty'],
        type: data.type as QuestionRecord['type'],
        options: Array.isArray(data.options) ? data.options.map(String) : [],
        correctIndex: Number(data.correctIndex || 0),
        explanation: String(data.explanation || ''),
        source: 'cloud',
      };
    });
    return [...cloud, ...INITIAL_QUESTIONS.map((qItem) => ({ ...qItem, source: 'seed' as const }))];
  } catch {
    return INITIAL_QUESTIONS.map((qItem) => ({ ...qItem, source: 'seed' as const }));
  }
}

export async function saveQuestionAdmin(item: Omit<QuestionRecord, 'id' | 'source'>): Promise<string> {
  const id = `q-${Date.now()}`;
  try {
    await setDoc(doc(db, 'questions', id), {
      prompt: item.prompt.trim().slice(0, 400),
      category: item.category.trim().slice(0, 60),
      difficulty: item.difficulty,
      type: item.type,
      options: item.options.slice(0, 4).map((o) => o.trim()),
      correctIndex: Math.max(0, Math.min(item.options.length - 1, item.correctIndex)),
      explanation: item.explanation.trim().slice(0, 500),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `questions/${id}`);
  }
}

export async function deleteQuestionAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'questions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `questions/${id}`);
  }
}

/* ==================== MEMORY PAIRS ==================== */
export async function fetchMemoryPairs(): Promise<MemoryPairRecord[]> {
  try {
    const q = query(collection(db, 'memoryPairs'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    const cloud: MemoryPairRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        type: data.type as MemoryPairRecord['type'],
        difficulty: data.difficulty as MemoryPairRecord['difficulty'],
        first: String(data.first || ''),
        second: String(data.second || ''),
        source: 'cloud',
      };
    });
    return [...cloud, ...INITIAL_MEMORY_PAIRS.map((p) => ({ ...p, source: 'seed' as const }))];
  } catch {
    return INITIAL_MEMORY_PAIRS.map((p) => ({ ...p, source: 'seed' as const }));
  }
}

export async function saveMemoryPairAdmin(item: Omit<MemoryPairRecord, 'id' | 'source'>): Promise<string> {
  const id = `mp-${Date.now()}`;
  try {
    await setDoc(doc(db, 'memoryPairs', id), {
      type: item.type,
      difficulty: item.difficulty,
      first: item.first.trim().slice(0, 120),
      second: item.second.trim().slice(0, 180),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `memoryPairs/${id}`);
  }
}

export async function deleteMemoryPairAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'memoryPairs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `memoryPairs/${id}`);
  }
}

/* ==================== GALLERY ==================== */
export async function fetchGallery(): Promise<GalleryItemRecord[]> {
  try {
    const q = query(collection(db, 'gallery'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    const cloud: GalleryItemRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        description: String(data.description || ''),
        category: String(data.category || ''),
        mediaType: data.mediaType === 'video' ? 'video' : 'image',
        mediaUrl: String(data.mediaUrl || ''),
        author: String(data.author || ''),
        source: 'cloud',
      };
    });
    return [...cloud, ...INITIAL_GALLERY.map((g) => ({ ...g, source: 'seed' as const }))];
  } catch {
    return INITIAL_GALLERY.map((g) => ({ ...g, source: 'seed' as const }));
  }
}

export async function saveGalleryAdmin(item: Omit<GalleryItemRecord, 'id' | 'source'>): Promise<string> {
  const safeUrl = sanitizeExternalUrl(item.mediaUrl);
  if (!safeUrl) throw new Error('رابط الوسائط يجب أن يبدأ بـ https:// أو http://');
  const id = `gal-${Date.now()}`;
  try {
    await setDoc(doc(db, 'gallery', id), {
      title: item.title.trim().slice(0, 140),
      description: item.description.trim().slice(0, 600),
      category: item.category.trim().slice(0, 80),
      mediaType: item.mediaType,
      mediaUrl: safeUrl,
      author: item.author.trim().slice(0, 100),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `gallery/${id}`);
  }
}

export async function deleteGalleryAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
  }
}

/* ==================== WORD WALL ==================== */
export async function fetchWordWall(): Promise<WordWallRecord[]> {
  try {
    const q = query(collection(db, 'wordWall'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    const cloud: WordWallRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        word: String(data.word || ''),
        reason: String(data.reason || ''),
        author: String(data.author || 'زائر محب للعربية'),
        likes: Number(data.likes || 0),
        createdAtMs: toMillis(data.createdAt),
        source: 'cloud',
      };
    });
    return [...cloud, ...INITIAL_WORD_WALL.map((w) => ({ ...w, source: 'seed' as const }))];
  } catch {
    return INITIAL_WORD_WALL.map((w) => ({ ...w, source: 'seed' as const }));
  }
}

export async function addWordWallEntry(input: {
  word: string;
  reason: string;
  author: string;
}): Promise<WordWallRecord> {
  const id = `ww-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  try {
    await setDoc(doc(db, 'wordWall', id), {
      word: input.word.trim().slice(0, 40),
      reason: input.reason.trim().slice(0, 200),
      author: (input.author.trim() || 'زائر محب للعربية').slice(0, 60),
      likes: 0,
      createdAt: serverTimestamp(),
    });
    return {
      id,
      word: input.word.trim(),
      reason: input.reason.trim(),
      author: input.author.trim() || 'زائر محب للعربية',
      likes: 0,
      createdAtMs: Date.now(),
      source: 'cloud',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `wordWall/${id}`);
  }
}

export async function likeWordWallEntry(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'wordWall', id), { likes: increment(1) });
  } catch (error) {
    console.warn('Could not increment word like:', error);
  }
}

export async function deleteWordWallAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'wordWall', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `wordWall/${id}`);
  }
}

/* ==================== WORD OF THE DAY ==================== */
export async function fetchWordsOfDay(): Promise<WordOfDayRecord[]> {
  try {
    const q = query(collection(db, 'wordOfDay'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    const cloud: WordOfDayRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        word: String(data.word || ''),
        meaning: String(data.meaning || ''),
        synonym: String(data.synonym || ''),
        antonym: String(data.antonym || ''),
        origin: String(data.origin || ''),
        example: String(data.example || ''),
        dateKey: String(data.dateKey || ''),
        source: 'cloud',
      };
    });
    return [...cloud, ...INITIAL_WORDS_OF_DAY.map((w) => ({ ...w, source: 'seed' as const }))];
  } catch {
    return INITIAL_WORDS_OF_DAY.map((w) => ({ ...w, source: 'seed' as const }));
  }
}

export async function saveWordOfDayAdmin(item: Omit<WordOfDayRecord, 'id' | 'source'>): Promise<string> {
  const id = `wod-${Date.now()}`;
  try {
    await setDoc(doc(db, 'wordOfDay', id), {
      word: item.word.trim().slice(0, 50),
      meaning: item.meaning.trim().slice(0, 400),
      synonym: item.synonym.trim().slice(0, 100),
      antonym: item.antonym.trim().slice(0, 100),
      origin: item.origin.trim().slice(0, 400),
      example: item.example.trim().slice(0, 300),
      dateKey: item.dateKey.trim().slice(0, 20),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `wordOfDay/${id}`);
  }
}

export async function deleteWordOfDayAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'wordOfDay', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `wordOfDay/${id}`);
  }
}
