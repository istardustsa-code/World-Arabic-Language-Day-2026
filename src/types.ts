export type SectionId =
  | 'home'
  | 'discover'
  | 'diversity'
  | 'poetry'
  | 'news'
  | 'challenges'
  | 'memory'
  | 'submit'
  | 'certificates'
  | 'gallery'
  | 'wordwall'
  | 'wordofday'
  | 'letters'
  | 'admin';

export type SubmissionCategory =
  | 'خاطرة'
  | 'قصيدة'
  | 'رسالة إلى اللغة العربية'
  | 'عبارة أدبية'
  | 'تأمل لغوي'
  | 'نص من إبداعي';

export type Difficulty = 'سهل' | 'متوسط' | 'صعب';

export interface SubmissionRecord {
  id: string;
  fullName: string;
  title: string;
  category: SubmissionCategory;
  content: string;
  wordCount: number;
  status: 'pending' | 'approved' | 'rejected';
  referenceCode: string;
  createdAtMs: number;
  source?: 'cloud' | 'seed';
}

export interface CertificateRecord {
  id: string;
  submissionId: string;
  participantName: string;
  submissionTitle: string;
  category: string;
  verificationCode: string;
  issuedAtMs: number;
}

export interface NewsRecord {
  id: string;
  title: string;
  summary: string;
  category: string;
  sourceName: string;
  sourceUrl: string;
  publishedDate: string;
  source?: 'cloud' | 'seed';
}

export interface PoemRecord {
  id: string;
  title: string;
  poet: string;
  poetBio: string;
  era: string;
  category: string;
  sadr: string;
  ajuz: string;
  verses: string;
  source?: 'cloud' | 'seed';
}

export interface FactRecord {
  id: string;
  title: string;
  body: string;
  category: string;
  source?: 'cloud' | 'seed';
}

export interface RareWordRecord {
  id: string;
  word: string;
  meaning: string;
  root: string;
  example: string;
}

export interface ProverbRecord {
  id: string;
  proverb: string;
  meaning: string;
  origin: string;
}

export interface CulturalThemeRecord {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  insight: string;
}

export interface DialectTermRecord {
  id: string;
  term: string;
  region: string;
  meaning: string;
  fusha: string;
  options: string[];
  regionOptions: string[];
}

export interface GreetingRecord {
  id: string;
  phrase: string;
  region: string;
  meaning: string;
}

export interface QuestionRecord {
  id: string;
  prompt: string;
  category: string;
  difficulty: Difficulty;
  type: 'choice' | 'boolean';
  options: string[];
  correctIndex: number;
  explanation: string;
  source?: 'cloud' | 'seed';
}

export interface MemoryPairRecord {
  id: string;
  type: 'معنى' | 'ضد' | 'حرف' | 'مثل';
  difficulty: Difficulty;
  first: string;
  second: string;
  source?: 'cloud' | 'seed';
}

export interface GalleryItemRecord {
  id: string;
  title: string;
  description: string;
  category: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  author: string;
  source?: 'cloud' | 'seed';
}

export interface WordWallRecord {
  id: string;
  word: string;
  reason: string;
  author: string;
  likes: number;
  createdAtMs: number;
  source?: 'cloud' | 'seed';
}

export interface WordOfDayRecord {
  id: string;
  word: string;
  meaning: string;
  synonym: string;
  antonym: string;
  origin: string;
  example: string;
  dateKey: string;
  source?: 'cloud' | 'seed';
}

export interface ArabicLetterRecord {
  letter: string;
  name: string;
  isolated: string;
  initial: string;
  medial: string;
  final: string;
  artNote: string;
  words: {
    word: string;
    meaning: string;
    sentence: string;
  }[];
}

export interface PlatformStatsRecord {
  totalVisits: number;
  totalGamesPlayed: number;
  totalSubmissions: number;
  totalCertificates: number;
}
