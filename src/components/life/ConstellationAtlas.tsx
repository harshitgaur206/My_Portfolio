import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Compass,
  Moon,
  Play,
  Radar,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';

type GameMode = 'study' | 'play' | 'free';

interface SectorStar {
  id: string;
  name: string;
  x: number; // 0..900 sky coordinate
  y: number; // 0..500 sky coordinate
  r: number;
  bright?: boolean;
}

interface SectorConstellation {
  id: string;
  sector: string;
  name: string;
  hint: string;
  stars: SectorStar[];
  edges: [string, string][];
}

// 6 iconic unmistakable constellations arranged cleanly across a single 900x500 futuristic star-sector map!
const SECTORS: SectorConstellation[] = [
  {
    id: 'cassiopeia',
    sector: 'SEC-01',
    name: 'Cassiopeia',
    hint: 'A sharp W-shaped zigzag in the upper-left sector.',
    stars: [
      { id: 'c1', name: 'Caph', x: 78, y: 112, r: 4.4 },
      { id: 'c2', name: 'Schedar', x: 126, y: 168, r: 5.0, bright: true },
      { id: 'c3', name: 'Gamma Cas', x: 178, y: 122, r: 5.0, bright: true },
      { id: 'c4', name: 'Ruchbah', x: 224, y: 176, r: 4.2 },
      { id: 'c5', name: 'Segin', x: 274, y: 102, r: 4.0 },
    ],
    edges: [
      ['c1', 'c2'],
      ['c2', 'c3'],
      ['c3', 'c4'],
      ['c4', 'c5'],
    ],
  },
  {
    id: 'ursa',
    sector: 'SEC-02',
    name: 'Big Dipper',
    hint: 'A ladle/dipper shape sweeping across the top-center sky.',
    stars: [
      { id: 'u1', name: 'Alkaid', x: 356, y: 106, r: 4.6 },
      { id: 'u2', name: 'Mizar', x: 408, y: 88, r: 4.8, bright: true },
      { id: 'u3', name: 'Alioth', x: 454, y: 106, r: 5.0, bright: true },
      { id: 'u4', name: 'Megrez', x: 492, y: 132, r: 4.0 },
      { id: 'u5', name: 'Phecda', x: 500, y: 184, r: 4.4 },
      { id: 'u6', name: 'Merak', x: 568, y: 182, r: 4.5 },
      { id: 'u7', name: 'Dubhe', x: 576, y: 122, r: 5.1, bright: true },
    ],
    edges: [
      ['u1', 'u2'],
      ['u2', 'u3'],
      ['u3', 'u4'],
      ['u4', 'u5'],
      ['u5', 'u6'],
      ['u6', 'u7'],
      ['u7', 'u4'],
    ],
  },
  {
    id: 'lyra',
    sector: 'SEC-03',
    name: 'Lyra',
    hint: 'A compact kite/parallelogram with blazing Vega in the upper-right.',
    stars: [
      { id: 'l1', name: 'Vega', x: 748, y: 88, r: 5.8, bright: true },
      { id: 'l2', name: 'Zeta Lyr', x: 734, y: 136, r: 4.0 },
      { id: 'l3', name: 'Beta Lyr', x: 720, y: 192, r: 4.4 },
      { id: 'l4', name: 'Gamma Lyr', x: 786, y: 204, r: 4.4 },
      { id: 'l5', name: 'Delta Lyr', x: 794, y: 146, r: 4.0 },
    ],
    edges: [
      ['l1', 'l2'],
      ['l2', 'l3'],
      ['l3', 'l4'],
      ['l4', 'l5'],
      ['l5', 'l2'],
    ],
  },
  {
    id: 'orion',
    sector: 'SEC-04',
    name: 'Orion',
    hint: 'The bold hourglass with three tight belt stars in lower-left.',
    stars: [
      { id: 'o1', name: 'Betelgeuse', x: 112, y: 268, r: 5.5, bright: true },
      { id: 'o2', name: 'Bellatrix', x: 222, y: 274, r: 4.8 },
      { id: 'o3', name: 'Alnitak', x: 142, y: 344, r: 4.4 },
      { id: 'o4', name: 'Alnilam', x: 168, y: 338, r: 4.8, bright: true },
      { id: 'o5', name: 'Mintaka', x: 194, y: 332, r: 4.2 },
      { id: 'o6', name: 'Saiph', x: 118, y: 422, r: 4.5 },
      { id: 'o7', name: 'Rigel', x: 234, y: 416, r: 5.6, bright: true },
    ],
    edges: [
      ['o1', 'o2'],
      ['o1', 'o3'],
      ['o2', 'o5'],
      ['o3', 'o4'],
      ['o4', 'o5'],
      ['o3', 'o6'],
      ['o5', 'o7'],
      ['o6', 'o7'],
    ],
  },
  {
    id: 'cygnus',
    sector: 'SEC-05',
    name: 'Cygnus',
    hint: 'The crisp Northern Cross glowing straight down center-bottom.',
    stars: [
      { id: 'g1', name: 'Deneb', x: 452, y: 260, r: 5.4, bright: true },
      { id: 'g2', name: 'Sadr', x: 452, y: 336, r: 4.8, bright: true },
      { id: 'g3', name: 'Albireo', x: 452, y: 432, r: 4.5 },
      { id: 'g4', name: 'Gienah', x: 356, y: 344, r: 4.2 },
      { id: 'g5', name: 'Fawaris', x: 548, y: 328, r: 4.2 },
    ],
    edges: [
      ['g1', 'g2'],
      ['g2', 'g3'],
      ['g4', 'g2'],
      ['g2', 'g5'],
    ],
  },
  {
    id: 'scorpius',
    sector: 'SEC-06',
    name: 'Scorpius',
    hint: 'A sweeping fish-hook tail curving across the lower-right sector.',
    stars: [
      { id: 's1', name: 'Antares', x: 668, y: 290, r: 5.5, bright: true },
      { id: 's2', name: 'Epsilon Sco', x: 682, y: 344, r: 4.4 },
      { id: 's3', name: 'Mu Sco', x: 706, y: 396, r: 4.2 },
      { id: 's4', name: 'Sargas', x: 756, y: 424, r: 4.6 },
      { id: 's5', name: 'Shaula', x: 806, y: 400, r: 5.1, bright: true },
      { id: 's6', name: 'Lesath', x: 816, y: 364, r: 4.2 },
    ],
    edges: [
      ['s1', 's2'],
      ['s2', 's3'],
      ['s3', 's4'],
      ['s4', 's5'],
      ['s5', 's6'],
    ],
  },
];

// Deterministic field of background decoy stars hiding the constellations (christinelfrank16/stargazing feel!)
const DECOY_STARS = Array.from({ length: 92 }, (_, i) => {
  const x = ((i * 173 + 47) % 864) + 18;
  const y = ((i * 109 + 31) % 464) + 18;
  return { x, y, r: 0.8 + (i % 4) * 0.45, o: 0.16 + (i % 5) * 0.08 };
});

// Subtle hex background grid centers (Rising Constellation 4X map aesthetic!)
const HEX_CENTERS = [
  { x: 175, y: 140 },
  { x: 465, y: 138 },
  { x: 758, y: 144 },
  { x: 170, y: 344 },
  { x: 452, y: 346 },
  { x: 742, y: 356 },
];

function hexPath(cx: number, cy: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(' ');
}

function edgeKey(a: string, b: string) {
  return [a, b].sort().join('::');
}

function sectorCenter(c: SectorConstellation) {
  const sx = c.stars.reduce((acc, s) => acc + s.x, 0) / c.stars.length;
  const sy = c.stars.reduce((acc, s) => acc + s.y, 0) / c.stars.length;
  return { x: sx, y: sy };
}

function playTone(enabled: boolean, freq: number, dur = 0.14, type: OscillatorType = 'sine') {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // ignore autoplay blocks silently
  }
}

/** Tiny silhouette blueprint preview for the target constellation HUD card. */
function MiniBlueprint({ constellation }: { constellation: SectorConstellation }) {
  const xs = constellation.stars.map((s) => s.x);
  const ys = constellation.stars.map((s) => s.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const span = Math.max(maxX - minX, maxY - minY, 1);
  const mapPt = (s: SectorStar) => ({
    x: 10 + ((s.x - minX) / span) * 44 + (1 - (maxX - minX) / span) * 22,
    y: 8 + ((s.y - minY) / span) * 38 + (1 - (maxY - minY) / span) * 19,
  });

  return (
    <svg viewBox="0 0 64 54" className="h-12 w-14 shrink-0 rounded-lg border border-line bg-bg/70 p-1">
      {constellation.edges.map(([a, b]) => {
        const pa = mapPt(constellation.stars.find((s) => s.id === a)!);
        const pb = mapPt(constellation.stars.find((s) => s.id === b)!);
        return (
          <line
            key={`${a}-${b}`}
            x1={pa.x}
            y1={pa.y}
            x2={pb.x}
            y2={pb.y}
            stroke="var(--star)"
            strokeOpacity="0.85"
            strokeWidth="1.5"
          />
        );
      })}
      {constellation.stars.map((s) => {
        const p = mapPt(s);
        return <circle key={s.id} cx={p.x} cy={p.y} r="2.2" fill="var(--text)" />;
      })}
    </svg>
  );
}

const SYNODIC = 29.53058867;
function getTonightMoon() {
  const knownNew = Date.UTC(2000, 0, 6, 18, 14, 0);
  const age = (((Date.now() - knownNew) / 86_400_000) % SYNODIC + SYNODIC) % SYNODIC;
  const phase = age / SYNODIC;
  const illum = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100);
  let label = 'New Moon';
  if (phase < 0.06 || phase > 0.94) label = 'New Moon';
  else if (phase < 0.22) label = 'Waxing Crescent';
  else if (phase < 0.28) label = 'First Quarter';
  else if (phase < 0.44) label = 'Waxing Gibbous';
  else if (phase < 0.56) label = 'Full Moon';
  else if (phase < 0.72) label = 'Waning Gibbous';
  else if (phase < 0.78) label = 'Last Quarter';
  else label = 'Waning Crescent';
  return { label, illum, age: age.toFixed(1) };
}

const ROUND_SECONDS = 90;

export function ConstellationAtlas() {
  const moon = useMemo(() => getTonightMoon(), []);

  const [mode, setMode] = useState<GameMode>('play');
  const [targetIdx, setTargetIdx] = useState<number>(0);
  const [pickedStarId, setPickedStarId] = useState<string | null>(null);
  const [foundEdges, setFoundEdges] = useState<string[]>([]);
  const [claimedIds, setClaimedIds] = useState<string[]>([]);
  const [wrongLines, setWrongLines] = useState<{ x1: number; y1: number; x2: number; y2: number; id: number }[]>([]);
  const [sparks, setSparks] = useState<{ x: number; y: number; id: number }[]>([]);

  const [timeLeft, setTimeLeft] = useState<number>(ROUND_SECONDS);
  const [running, setRunning] = useState<boolean>(false);
  const [ended, setEnded] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('hg-constellation-best') || '0', 10) || 0;
    } catch {
      return 0;
    }
  });
  const [sonarTarget, setSonarTarget] = useState<{ x: number; y: number; key: number } | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [hoveredStar, setHoveredStar] = useState<SectorStar | null>(null);
  const [toast, setToast] = useState<string>('Press Start Timed or click any star in the target sector!');

  const wrongIdRef = useRef(0);
  const sparkIdRef = useRef(0);

  const targetSector = SECTORS[targetIdx] ?? SECTORS[0];
  const allStarsMap = useMemo(() => {
    const m = new Map<string, { star: SectorStar; sectorId: string }>();
    for (const sec of SECTORS) {
      for (const s of sec.stars) m.set(s.id, { star: s, sectorId: sec.id });
    }
    return m;
  }, []);

  // Live game countdown timer in Play mode
  useEffect(() => {
    if (mode !== 'play' || !running || ended) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setEnded(true);
          setToast('Mission clock ended! See your score below or launch another run.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, running, ended]);

  // Save best score
  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      try {
        localStorage.setItem('hg-constellation-best', String(score));
      } catch {
        // ignore storage errors
      }
    }
  }, [score, bestScore]);

  const startTimedGame = () => {
    setMode('play');
    setTargetIdx(0);
    setPickedStarId(null);
    setFoundEdges([]);
    setClaimedIds([]);
    setWrongLines([]);
    setScore(0);
    setStreak(0);
    setTimeLeft(ROUND_SECONDS);
    setEnded(false);
    setRunning(true);
    setSonarTarget(null);
    setToast(`Sector scan active! Locate & connect ${SECTORS[0].name}.`);
    playTone(soundOn, 520, 0.16, 'triangle');
  };

  const resetBoard = (nextMode: GameMode) => {
    setMode(nextMode);
    setRunning(false);
    setEnded(false);
    setPickedStarId(null);
    setWrongLines([]);
    setSonarTarget(null);
    if (nextMode === 'study') {
      setToast('Study mode: click any sector pill below to inspect its stars.');
    } else if (nextMode === 'free') {
      setToast('Free Claim mode: no timer — trace any sector constellation across the map!');
    } else {
      setToast('Hit Start Timed for a 90s run — or click stars to practice!');
    }
  };

  const triggerSonar = () => {
    const c = sectorCenter(targetSector);
    setSonarTarget({ x: c.x, y: c.y, key: Date.now() });
    setToast(`Sonar ping locked onto ${targetSector.sector} — ${targetSector.hint}`);
    playTone(soundOn, 660, 0.22, 'sine');
  };

  const handleStarClick = (star: SectorStar, ownerSectorId: string) => {
    if (mode === 'study') {
      const idx = SECTORS.findIndex((s) => s.id === ownerSectorId);
      if (idx >= 0) setTargetIdx(idx);
      setHoveredStar(star);
      playTone(soundOn, 480, 0.08, 'sine');
      return;
    }

    if (ended) return;

    if (!pickedStarId) {
      setPickedStarId(star.id);
      playTone(soundOn, 440, 0.07, 'sine');
      return;
    }

    if (pickedStarId === star.id) {
      setPickedStarId(null);
      return;
    }

    const fromEntry = allStarsMap.get(pickedStarId);
    if (!fromEntry) {
      setPickedStarId(null);
      return;
    }

    const key = edgeKey(pickedStarId, star.id);
    const matchingSector = SECTORS.find((sec) =>
      mode === 'free'
        ? sec.edges.some(([a, b]) => edgeKey(a, b) === key)
        : sec.id === targetSector.id && sec.edges.some(([a, b]) => edgeKey(a, b) === key)
    );

    if (matchingSector) {
      if (!foundEdges.includes(key)) {
        const nextEdges = [...foundEdges, key];
        setFoundEdges(nextEdges);
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setScore((sc) => sc + 100 + Math.min(100, (nextStreak - 1) * 25));

        const midX = (fromEntry.star.x + star.x) * 0.5;
        const midY = (fromEntry.star.y + star.y) * 0.5;
        const sid = ++sparkIdRef.current;
        setSparks((prev) => [...prev.slice(-6), { x: midX, y: midY, id: sid }]);
        playTone(soundOn, 540 + Math.min(320, nextStreak * 40), 0.14, 'triangle');

        // Check if sector is fully connected!
        const allDone = matchingSector.edges.every(([a, b]) => nextEdges.includes(edgeKey(a, b)));
        if (allDone && !claimedIds.includes(matchingSector.id)) {
          const nextClaimed = [...claimedIds, matchingSector.id];
          setClaimedIds(nextClaimed);
          setScore((sc) => sc + 250);
          playTone(soundOn, 880, 0.28, 'sine');
          const c = sectorCenter(matchingSector);
          const cid = ++sparkIdRef.current;
          setSparks((prev) => [...prev.slice(-6), { x: c.x, y: c.y, id: cid }]);

          if (nextClaimed.length === SECTORS.length) {
            setRunning(false);
            setEnded(true);
            setScore((sc) => sc + timeLeft * 10);
            setToast(`All 6 star sectors claimed! Time bonus: +${timeLeft * 10} pts.`);
          } else {
            // Advance to next unclaimed sector in Play mode
            if (mode === 'play') {
              const nextIdx = SECTORS.findIndex((s) => !nextClaimed.includes(s.id));
              if (nextIdx >= 0) {
                setTargetIdx(nextIdx);
                setToast(`✓ ${matchingSector.name} claimed! Next target: ${SECTORS[nextIdx].name}.`);
              }
            } else {
              setToast(`✓ ${matchingSector.name} claimed! (${nextClaimed.length}/6 sectors)`);
            }
          }
        } else {
          setToast(`Connected! Streak ×${nextStreak} (+${100 + Math.min(100, (nextStreak - 1) * 25)} pts)`);
        }
      }
      setPickedStarId(star.id);
    } else {
      // Wrong attempt line — fades gently (classic stargazing feedback!)
      const wid = ++wrongIdRef.current;
      setWrongLines((prev) => [
        ...prev.slice(-5),
        { x1: fromEntry.star.x, y1: fromEntry.star.y, x2: star.x, y2: star.y, id: wid },
      ]);
      window.setTimeout(() => {
        setWrongLines((prev) => prev.filter((l) => l.id !== wid));
      }, 950);
      setStreak(0);
      setPickedStarId(star.id);
      setToast(
        mode === 'play'
          ? `Wrong link for ${targetSector.name} — streak reset. Use Sonar if stuck!`
          : 'No link between those two stars — try another pair!'
      );
      playTone(soundOn, 190, 0.12, 'sawtooth');
    }
  };

  return (
    <div
      style={{ boxShadow: 'var(--shadow-card)' }}
      className="relative overflow-hidden rounded-[28px] border border-line bg-surface p-4 sm:p-6"
    >
      {/* Futuristic tactical corner brackets */}
      <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 border-t-2 border-l-2 border-accent/65" />
      <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-4 w-4 border-t-2 border-r-2 border-accent/65" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-4 w-4 border-b-2 border-l-2 border-accent/65" />
      <span aria-hidden="true" className="pointer-events-none absolute right-2.5 bottom-2.5 h-4 w-4 border-r-2 border-b-2 border-accent/65" />

      {/* Top Command Console Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-line bg-surface-soft p-1">
            {[
              { id: 'play' as const, label: 'Timed Game', icon: Trophy },
              { id: 'free' as const, label: 'Free Claim', icon: Sparkles },
              { id: 'study' as const, label: 'Study Map', icon: Compass },
            ].map(({ id, label, icon: Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => resetBoard(id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.07em] transition ${
                    active ? 'text-accent-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="rc-mode-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-accent"
                    />
                  )}
                  <Icon className="relative z-10 h-3 w-3" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={startTimedGame}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-emerald-500 transition hover:scale-105"
          >
            <Play className="h-3 w-3" />
            <span>{running ? 'Restart 90s' : 'Start 90s Run'}</span>
          </button>
        </div>

        {/* Live Telemetry Stats */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.08em]">
          <span className="text-muted tabular-nums">
            Time <strong className={`ml-1 ${timeLeft <= 15 && running ? 'text-rose-500' : 'text-ink'}`}>{timeLeft}s</strong>
          </span>
          <span className="text-muted tabular-nums">
            Score <strong className="ml-1 text-accent">{score}</strong>
          </span>
          <span className="text-muted tabular-nums">
            Claimed <strong className="ml-1 text-star">{claimedIds.length}/6</strong>
          </span>
          {bestScore > 0 && (
            <span className="hidden items-center gap-1 text-star tabular-nums sm:inline-flex">
              <Award className="h-3.5 w-3.5" />
              <span>Best {bestScore}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-label={soundOn ? 'Mute synth sounds' : 'Enable synth sounds'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface-soft text-muted transition hover:border-accent hover:text-ink"
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5 text-accent" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Mission Target Strip (shows silhouette blueprint + Sonar ping button!) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-soft/70 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <MiniBlueprint constellation={targetSector} />
          <div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-star">
              {mode === 'study' ? `Studying · ${targetSector.sector}` : `Target · ${targetSector.sector} · ${targetSector.edges.length} links`}
            </p>
            <p className="font-display text-lg font-bold text-ink">{targetSector.name}</p>
            <p className="text-[11.5px] text-muted">{toast}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={triggerSonar}
            className="inline-flex items-center gap-1.5 rounded-full border border-star-border bg-star-soft px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.07em] text-star transition hover:scale-105"
          >
            <Radar className="h-3.5 w-3.5" />
            <span>Sonar Ping</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setFoundEdges([]);
              setClaimedIds([]);
              setPickedStarId(null);
              setWrongLines([]);
              setScore(0);
              setStreak(0);
              setEnded(false);
              setRunning(false);
              setTimeLeft(ROUND_SECONDS);
              setToast('Map cleared! Click Start 90s Run or pick any sector.');
            }}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.07em] text-muted transition hover:border-accent hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Main Futuristic Tactical Star-Sector Map */}
      <div className="relative mt-4 overflow-hidden rounded-2xl border border-line bg-bg">
        <svg viewBox="0 0 900 500" className="h-auto w-full select-none" role="img" aria-label="Interactive star-sector constellation game">
          <defs>
            <radialGradient id="rc-map-glow" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.12" />
              <stop offset="65%" stopColor="var(--star)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="var(--bg)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="900" height="500" fill="url(#rc-map-glow)" />

          {/* Subtle Tactical Hex Sector Boundaries (Rising Constellation feel!) */}
          {SECTORS.map((sec, idx) => {
            const hc = HEX_CENTERS[idx];
            const isClaimed = claimedIds.includes(sec.id);
            const isActiveStudy = mode === 'study' && idx === targetIdx;
            return (
              <g key={`hex-${sec.id}`}>
                <polygon
                  points={hexPath(hc.x, hc.y, 118)}
                  fill={isClaimed ? 'rgba(16, 185, 129, 0.08)' : isActiveStudy ? 'var(--accent-soft)' : 'none'}
                  stroke={isClaimed ? '#10B981' : isActiveStudy ? 'var(--accent)' : 'var(--border)'}
                  strokeOpacity={isClaimed ? 0.55 : isActiveStudy ? 0.55 : 0.45}
                  strokeDasharray={isClaimed ? undefined : '4 7'}
                  strokeWidth={isClaimed || isActiveStudy ? 1.5 : 0.9}
                />
                <text
                  x={hc.x}
                  y={hc.y - 98}
                  textAnchor="middle"
                  fill={isClaimed ? '#10B981' : 'var(--muted)'}
                  fontSize="9.5"
                  fontFamily='"JetBrains Mono", monospace'
                  opacity={isClaimed || isActiveStudy ? 0.9 : 0.45}
                >
                  {isClaimed ? `✓ ${sec.name.toUpperCase()}` : sec.sector}
                </text>
              </g>
            );
          })}

          {/* Faint decoy background stars hiding the constellations */}
          {DECOY_STARS.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="var(--text)" opacity={d.o} />
          ))}

          {/* Expanding Sonar Ping Wave on Hint */}
          <AnimatePresence>
            {sonarTarget && (
              <g key={sonarTarget.key}>
                {[0, 0.25].map((delay) => (
                  <motion.circle
                    key={delay}
                    cx={sonarTarget.x}
                    cy={sonarTarget.y}
                    r={10}
                    fill="none"
                    stroke="var(--star)"
                    strokeWidth="2"
                    initial={{ r: 10, opacity: 0.9 }}
                    animate={{ r: 128, opacity: 0 }}
                    transition={{ duration: 1.5, delay, ease: 'easeOut' }}
                  />
                ))}
              </g>
            )}
          </AnimatePresence>

          {/* Study Mode lines + Claimed green verified beams + In-progress green beams */}
          {SECTORS.map((sec, idx) => {
            const isStudyTarget = mode === 'study' && idx === targetIdx;
            const isClaimed = claimedIds.includes(sec.id);
            return sec.edges.map(([a, b]) => {
              const key = edgeKey(a, b);
              const isFound = foundEdges.includes(key);
              if (!isStudyTarget && !isFound) return null;
              const sa = sec.stars.find((s) => s.id === a)!;
              const sb = sec.stars.find((s) => s.id === b)!;
              return (
                <motion.line
                  key={`line-${key}-${mode}`}
                  x1={sa.x}
                  y1={sa.y}
                  x2={sb.x}
                  y2={sb.y}
                  stroke={isFound || isClaimed ? '#10B981' : 'var(--accent)'}
                  strokeWidth={isClaimed ? 2.6 : 2.1}
                  strokeOpacity="0.9"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.28 }}
                />
              );
            });
          })}

          {/* Wrong attempt fading white/muted lines (classic stargazing feedback!) */}
          {wrongLines.map((l) => (
            <motion.line
              key={`wrong-${l.id}`}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke="var(--text)"
              strokeDasharray="5 5"
              strokeWidth="1.5"
              initial={{ opacity: 0.72 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.9 }}
            />
          ))}

          {/* Interactive Constellation Stars */}
          {SECTORS.map((sec, idx) => {
            const isClaimed = claimedIds.includes(sec.id);
            const isStudyTarget = mode === 'study' && idx === targetIdx;
            return sec.stars.map((s) => {
              const picked = pickedStarId === s.id;
              const hovered = hoveredStar?.id === s.id;
              const fill = isClaimed
                ? '#10B981'
                : picked
                ? 'var(--accent)'
                : isStudyTarget
                ? 'var(--star)'
                : s.bright
                ? 'var(--star)'
                : 'var(--text)';
              return (
                <g
                  key={s.id}
                  onMouseEnter={() => setHoveredStar(s)}
                  onMouseLeave={() => setHoveredStar(null)}
                  onClick={() => handleStarClick(s, sec.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r={picked || hovered ? s.r + 12 : s.r + 6}
                    fill={fill}
                    opacity={picked ? 0.36 : hovered ? 0.26 : isClaimed ? 0.2 : 0.12}
                  />
                  {picked && (
                    <motion.circle
                      cx={s.x}
                      cy={s.y}
                      r={s.r + 7}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="1.4"
                      animate={{ r: [s.r + 6, s.r + 15, s.r + 6], opacity: [0.9, 0.3, 0.9] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    />
                  )}
                  <circle cx={s.x} cy={s.y} r={16} fill="transparent" />
                  <circle cx={s.x} cy={s.y} r={hovered || picked ? s.r + 1.4 : s.r} fill={fill} />
                  {(isStudyTarget || isClaimed || hovered || picked) && (
                    <text
                      x={s.x + s.r + 6}
                      y={s.y + 3}
                      fill="var(--text)"
                      fontSize="9.5"
                      fontFamily='"JetBrains Mono", monospace'
                      opacity={hovered || picked ? 1 : 0.78}
                    >
                      {s.name}
                    </text>
                  )}
                </g>
              );
            });
          })}

          {/* Completion Sparkle Bursts */}
          <AnimatePresence>
            {sparks.map((sp) => (
              <g key={sp.id}>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const a = (i / 6) * Math.PI * 2;
                  return (
                    <motion.circle
                      key={i}
                      cx={sp.x}
                      cy={sp.y}
                      r="2.4"
                      fill="#10B981"
                      initial={{ x: 0, y: 0, opacity: 1 }}
                      animate={{ x: Math.cos(a) * 28, y: Math.sin(a) * 28, opacity: 0 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                    />
                  );
                })}
              </g>
            ))}
          </AnimatePresence>
        </svg>

        {/* End-of-Run Summary Overlay */}
        <AnimatePresence>
          {ended && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-bg/80 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.92, y: 12 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-sm rounded-3xl border border-accent-border bg-surface p-6 text-center shadow-2xl"
              >
                <Trophy className="mx-auto h-8 w-8 text-star" />
                <h3 className="mt-3 font-display text-2xl font-bold text-ink">
                  {claimedIds.length === SECTORS.length ? 'Galaxy Conquered!' : 'Scan Complete'}
                </h3>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.09em] text-accent">
                  {claimedIds.length}/6 Sectors Claimed · {score} pts
                </p>
                <p className="mt-2 text-xs text-muted">
                  Best Score: <strong className="text-star tabular-nums">{bestScore}</strong>
                </p>
                <button
                  type="button"
                  onClick={startTimedGame}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink transition hover:scale-105"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Play Again</span>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Sector Selector Pills + Compact Tonight's Moon Strip */}
      <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {SECTORS.map((sec, idx) => {
            const isClaimed = claimedIds.includes(sec.id);
            const isTarget = idx === targetIdx;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setTargetIdx(idx);
                  if (mode === 'study') setToast(`${sec.name} — ${sec.hint}`);
                }}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.07em] transition ${
                  isClaimed
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-500'
                    : isTarget
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-line bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                {isClaimed && <CheckCircle2 className="h-3 w-3" />}
                <span>{sec.name}</span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface-soft px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
          <Moon className="h-3 w-3 text-star" />
          <span>
            {moon.label} · {moon.illum}% · Age {moon.age}d
          </span>
        </div>
      </div>
    </div>
  );
}
