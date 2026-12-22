import { useCallback, useEffect, useRef, useState } from 'react';

interface ScriptEntry {
  first: string;
  last: string;
  lang: string;
  code: string;
  dir?: 'ltr' | 'rtl';
  fontFamily: string;
  scale?: number;
  lineHeight?: string;
}

const NAME_VARIANTS: ScriptEntry[] = [
  {
    first: 'Harshit',
    last: 'Gaur',
    lang: 'en',
    code: 'EN',
    fontFamily: 'var(--font-display)',
    scale: 1,
    lineHeight: '0.89',
  },
  {
    first: 'हर्षित',
    last: 'गौड़',
    lang: 'hi',
    code: 'HI',
    fontFamily: "'Noto Sans Devanagari', var(--font-display), sans-serif",
    scale: 0.84,
    lineHeight: '1.14',
  },
  {
    first: 'Harshit',
    last: 'Gaur',
    lang: 'en',
    code: 'EN',
    fontFamily: 'var(--font-display)',
    scale: 1,
    lineHeight: '0.89',
  },
  {
    first: 'ہرشت',
    last: 'گوڑ',
    lang: 'ur',
    code: 'UR',
    dir: 'rtl',
    fontFamily: "'Noto Sans Arabic', var(--font-display), sans-serif",
    scale: 0.82,
    lineHeight: '1.18',
  },
  {
    first: 'Harshit',
    last: 'Gaur',
    lang: 'en',
    code: 'EN',
    fontFamily: 'var(--font-display)',
    scale: 1,
    lineHeight: '0.89',
  },
  {
    first: 'ハルシット',
    last: 'ガウル',
    lang: 'ja',
    code: 'JA',
    fontFamily: "'Noto Sans JP', var(--font-display), sans-serif",
    scale: 0.74,
    lineHeight: '1.04',
  },
  {
    first: 'Harshit',
    last: 'Gaur',
    lang: 'en',
    code: 'EN',
    fontFamily: 'var(--font-display)',
    scale: 1,
    lineHeight: '0.89',
  },
  {
    first: '하르싯',
    last: '가우르',
    lang: 'ko',
    code: 'KO',
    fontFamily: "'Noto Sans KR', var(--font-display), sans-serif",
    scale: 0.78,
    lineHeight: '1.08',
  },
  {
    first: 'Harshit',
    last: 'Gaur',
    lang: 'en',
    code: 'EN',
    fontFamily: 'var(--font-display)',
    scale: 1,
    lineHeight: '0.89',
  },
  {
    first: 'Харшит',
    last: 'Гаур',
    lang: 'ru',
    code: 'RU',
    fontFamily: 'var(--font-display), sans-serif',
    scale: 0.9,
    lineHeight: '0.94',
  },
];

const GLITCH_POOL: Record<string, string[]> = {
  en: ['/', '_', '#', '*', '=', '0', '1', 'X', 'H', 'G', 'R', 'A', 'T', 'S'],
  hi: ['क', 'र', 'ष', 'त', 'ग', 'ड', 'ह', 'स', 'म', 'न', '0', '1'],
  ur: ['ہ', 'ر', 'ش', 'ت', 'گ', 'و', 'ڑ', 'س', 'ن', 'م', '0', '1'],
  ja: ['ア', 'イ', 'ウ', 'エ', 'オ', 'ハ', 'ル', 'シ', 'ツ', 'ガ', 'ウ', 'ラ'],
  ko: ['하', '르', '싯', '가', '우', '르', '노', '미', '시', '다'],
  ru: ['Х', 'А', 'Р', 'Ш', 'И', 'Т', 'Г', 'У', 'Д', 'К', '0', '1'],
};

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

function decodeLine(
  units: string[],
  pool: string[],
  progress: number,
  isIndicOrArabic: boolean
): string {
  if (progress <= 0) {
    return units.map((u, i) => (isIndicOrArabic && i > 2 ? u : pool[Math.floor(Math.random() * pool.length)])).join('');
  }
  if (progress >= 1) return units.join('');

  const lockedCount = Math.floor(progress * units.length);
  return units
    .map((unit, i) => {
      if (i < lockedCount) return unit;
      if (isIndicOrArabic && i > lockedCount + 2) return unit;
      return pool[Math.floor(Math.random() * pool.length)];
    })
    .join('');
}

const DECODE_MS = 560;
const GLITCH_FX_MS = 640;

export function MultilingualGlitchName() {
  const [index, setIndex] = useState(0);
  const [displayFirst, setDisplayFirst] = useState(NAME_VARIANTS[0].first);
  const [displayLast, setDisplayLast] = useState(NAME_VARIANTS[0].last);
  const [glitching, setGlitching] = useState(false);

  const holdTimerRef = useRef<number | null>(null);
  const fxTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  const current = NAME_VARIANTS[index];

  const triggerGlitch = useCallback((nextIdx: number) => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIndex(0);
      setDisplayFirst(NAME_VARIANTS[0].first);
      setDisplayLast(NAME_VARIANTS[0].last);
      setGlitching(false);
      return;
    }

    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const target = NAME_VARIANTS[nextIdx];
    const firstUnits = splitGraphemes(target.first);
    const lastUnits = splitGraphemes(target.last);
    const pool = GLITCH_POOL[target.lang] ?? GLITCH_POOL.en;
    const isIndicOrArabic = target.lang === 'hi' || target.lang === 'ur';

    setIndex(nextIdx);
    setGlitching(true);

    const start = performance.now();
    let lastSwap = 0;

    // Staggered 2-line wave decode: first name locks slightly ahead of last name
    const frame = (now: number) => {
      const elapsed = now - start;
      const pFirst = Math.min(1, elapsed / (DECODE_MS - 110));
      const pLast = Math.min(1, Math.max(0, (elapsed - 100) / (DECODE_MS - 40)));

      if (pFirst >= 1 && pLast >= 1) {
        setDisplayFirst(target.first);
        setDisplayLast(target.last);
        return;
      }

      if (now - lastSwap >= 42) {
        lastSwap = now;
        setDisplayFirst(decodeLine(firstUnits, pool, pFirst, isIndicOrArabic));
        setDisplayLast(decodeLine(lastUnits, pool, pLast, isIndicOrArabic));
      }

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);

    fxTimerRef.current = window.setTimeout(() => {
      setDisplayFirst(target.first);
      setDisplayLast(target.last);
      setGlitching(false);
    }, GLITCH_FX_MS);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const holdMs = NAME_VARIANTS[index].lang === 'en' ? 3500 : 2100;
    holdTimerRef.current = window.setTimeout(() => {
      triggerGlitch((index + 1) % NAME_VARIANTS.length);
    }, holdMs);

    return () => {
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    };
  }, [index, triggerGlitch]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
      if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleManualGlitch = () => {
    if (glitching) return;
    triggerGlitch((index + 1) % NAME_VARIANTS.length);
  };

  return (
    <div className="relative select-none" onMouseEnter={handleManualGlitch}>
      {/* Fixed stacked height prevents layout shift across Latin, Devanagari, Urdu, CJK & Cyrillic */}
      <h1
        aria-label="Harshit Gaur"
        className="flex min-h-[1.86em] flex-col justify-center overflow-visible font-display text-[clamp(3.65rem,15.5vw,8.1rem)] leading-[0.94] font-bold tracking-[-0.04em] text-ink sm:min-h-[1.92em] sm:text-[clamp(3.8rem,8.6vw,8.1rem)]"
      >
        <span
          className="glitch-stage flex w-fit flex-col"
          data-glitching={glitching ? 'true' : 'false'}
          lang={current.lang}
          dir={current.dir || 'ltr'}
          style={{
            fontFamily: current.fontFamily,
            fontSize: current.scale ? `${current.scale}em` : undefined,
            lineHeight: current.lineHeight,
          }}
        >
          {/* Line 1: First Name */}
          <span className="relative inline-block w-fit whitespace-nowrap">
            <span className="glitch-core inline-block">{displayFirst}</span>
            <span aria-hidden="true" className="glitch-slice glitch-slice-accent">
              {displayFirst}
            </span>
            <span aria-hidden="true" className="glitch-slice glitch-slice-star">
              {displayFirst}
            </span>
          </span>

          {/* Line 2: Last Name */}
          <span className="relative inline-block w-fit whitespace-nowrap">
            <span className="glitch-core inline-block">{displayLast}</span>
            <span aria-hidden="true" className="glitch-slice glitch-slice-accent">
              {displayLast}
            </span>
            <span aria-hidden="true" className="glitch-slice glitch-slice-star">
              {displayLast}
            </span>
          </span>

          {/* Single scan bar sweeping across the full stacked block during decode */}
          {glitching && <span aria-hidden="true" className="glitch-scanbar" />}
        </span>
      </h1>

      <span
        aria-hidden="true"
        className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
      >
        <span className="h-1 w-1 rounded-full bg-star" />
        <span>SCRIPT · {current.code}</span>
        {current.lang !== 'en' && <span className="opacity-70">· Harshit Gaur</span>}
      </span>
    </div>
  );
}
