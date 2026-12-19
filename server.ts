import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Audio TTS requires v1beta
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Simple bounded in-memory LRU cache for generated WAV clips
const MAX_CACHE_ENTRIES = 80;
const ttsCache = new Map<string, { data: string; mimeType: string }>();

function getCache(key: string) {
  const val = ttsCache.get(key);
  if (!val) return null;
  ttsCache.delete(key);
  ttsCache.set(key, val);
  return val;
}

function setCache(key: string, value: { data: string; mimeType: string }) {
  if (ttsCache.has(key)) ttsCache.delete(key);
  ttsCache.set(key, value);
  if (ttsCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
}

const STYLE_INSTRUCTIONS: Record<string, string> = {
  verse:
    'Eloquent, clear, warm Modern Standard Arabic poetry narrator (فصحى بليغة وواضحة). Recite this verse with classical poise, accurate diacritics (تشكيل سليم), gentle pauses between the two hemistichs, and rich cultural warmth. Do not add extra words.',
  poem:
    'Distinguished, fluent Classical Arabic poetry reciter (فصحى متقنة وطلاقة عالية). Read clearly at a measured rhythmic pace with refined emotional resonance and precise Arabic pronunciation. Read only the provided text.',
  word:
    'Articulate, crystal-clear Modern Standard Arabic educator (فصحى تربوية واضحة وسلسة). Pronounce the Arabic word, its meaning, and its example sentence fluently with crisp articulation and calm pacing.',
  letter:
    'Warm, clear Modern Standard Arabic teacher (فصحى تعليمية واضحة وفصيحة). Pronounce the Arabic letter name and example words crisply and fluently for learners of all ages.',
};

const app = express();
app.use(express.json({ limit: '64kb' }));

app.post('/api/tts', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'خدمة الصوت الفصيح غير مهيأة حالياً. يُرجى التحقق من مفتاح API في الإعدادات.',
      });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const styleKey = typeof req.body?.style === 'string' ? req.body.style : 'word';
    const voice = req.body?.voice === 'Charon' ? 'Charon' : 'Kore';

    if (!rawText || rawText.length < 1 || rawText.length > 2200) {
      res.status(400).json({
        error: 'النص المطلوب قراءته غير صالح أو يتجاوز الطول المسموح.',
      });
      return;
    }

    const stylePrompt = STYLE_INSTRUCTIONS[styleKey] || STYLE_INSTRUCTIONS.word;
    const cacheKey = crypto
      .createHash('sha256')
      .update(`${voice}|${styleKey}|${rawText}`)
      .digest('hex');

    const cached = getCache(cacheKey);
    if (cached) {
      res.json({
        audioBase64: cached.data,
        mimeType: cached.mimeType,
        cached: true,
      });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: rawText,
          annotations: [
            {
              type: 'speech_metadata',
              style: stylePrompt,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'ar-SA',
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({
        error: 'تعذّر توليد المقطع الصوتي الفصيح من الخدمة في هذه اللحظة.',
      });
      return;
    }

    const mimeType = audio.mime_type || 'audio/wav';
    setCache(cacheKey, { data: audio.data, mimeType });

    res.json({
      audioBase64: audio.data,
      mimeType,
      cached: false,
    });
  } catch (err) {
    console.error('TTS error:', err);
    const message = err instanceof Error ? err.message : '';
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'تم تجاوز الحد المؤقت لخدمة الصوت، يُرجى المحاولة بعد قليل.',
      });
      return;
    }
    res.status(500).json({
      error: 'تعذّر تشغيل الإلقاء الصوتي الفصيح حالياً. يُرجى المحاولة مجدداً.',
    });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (!isProduction) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const ngAllowedHosts = (process.env.NG_ALLOWED_HOSTS || '')
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: { server: httpServer },
        ...(ngAllowedHosts.length > 0
          ? { allowedHosts: ['localhost', '127.0.0.1', ...ngAllowedHosts] }
          : {}),
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

void startServer();
