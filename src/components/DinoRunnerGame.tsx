import { useCallback, useEffect, useRef, useState } from 'react';

type GameMode = 'auto' | 'manual' | 'gameover';

interface Obstacle {
  kind: 'cactus-sm' | 'cactus-lg' | 'cactus-group' | 'ptero';
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Cloud {
  x: number;
  y: number;
  variant: 0 | 1 | 2;
  px: number;
  speed: number;
  alpha: number;
}

interface ThemePalette {
  bg: string;
  ink: string;
  muted: string;
  accent: string;
  star: string;
  highlight: string;
  isLight: boolean;
}

const GRAVITY = 0.58;
const JUMP_VELOCITY = -10.6;
const GLITCH_DURATION_MS = 560;
const TOUCH_IDLE_TO_AUTO_MS = 4500;
const BASE_SPEED = 4.6;
const MAX_SPEED = 8.8;
const HI_KEY = 'hg_contact_dino_hi';

// Classic Chrome Dino iconic pixel-art sprites
const DINO_STAND_BASE = [
  '...........########.',
  '..........###.######',
  '..........##########',
  '..........##########',
  '..........##########',
  '..........#####.....',
  '..........########..',
  '..........######....',
  '#........######.....',
  '#.......#######.....',
  '##.....##########...',
  '###...#########.#...',
  '####.##########.....',
  '##############......',
  '.############.......',
  '..##########........',
  '...########.........',
  '....###..##.........',
];

const DINO_LEGS_A = [
  '....##...##.........',
  '....###..#..........',
];

const DINO_LEGS_B = [
  '....##...##.........',
  '.....#...###........',
];

const DINO_LEGS_IDLE = [
  '....##...##.........',
  '....###..###........',
];

const DINO_DUCK_BASE = [
  '..................########.',
  '.................###.######',
  '#................##########',
  '##...######################',
  '##########################.',
  '.#####################.....',
  '..###################......',
  '...#############...........',
];

const DINO_DUCK_LEGS_A = [
  '.....##...##...............',
  '.....###..#................',
];

const DINO_DUCK_LEGS_B = [
  '.....##...##...............',
  '......#...###..............',
];

const PTERO_WING_UP = [
  '........##............',
  '.......###............',
  '......#####...........',
  '..###.######..........',
  '.############.........',
  '##############........',
  '...###############....',
  '.....################.',
  '.......###########....',
];

const PTERO_WING_DOWN = [
  '..###.................',
  '.#####................',
  '##############........',
  '...###############....',
  '.....################.',
  '.......###########....',
  '.......#####..........',
  '........###...........',
  '........##............',
];

const CACTUS_TALL = [
  '....##....',
  '...####...',
  '...####...',
  '.#.####...',
  '##.####.#.',
  '##.####.##',
  '##.####.##',
  '#######.##',
  '.######.##',
  '...#######',
  '...######.',
  '...####...',
  '...####...',
  '...####...',
  '...####...',
  '...####...',
];

const CACTUS_SMALL = [
  '...##...',
  '..####..',
  '.######.',
  '#.####.#',
  '#.####.#',
  '######.#',
  '.#####.#',
  '..######',
  '..####..',
  '..####..',
  '..####..',
  '..####..',
];

function drawSprite(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  x: number,
  y: number,
  px: number,
  color: string
) {
  ctx.fillStyle = color;
  const rx = Math.round(x);
  const ry = Math.round(y);
  for (let r = 0; r < rows.length; r += 1) {
    const row = rows[r];
    let runStart = -1;
    for (let c = 0; c <= row.length; c += 1) {
      const isFilled = c < row.length && row[c] === '#';
      if (isFilled && runStart === -1) {
        runStart = c;
      } else if (!isFilled && runStart !== -1) {
        ctx.fillRect(
          Math.floor(rx + runStart * px),
          Math.floor(ry + r * px),
          Math.ceil((c - runStart) * px),
          Math.ceil(px + 0.35)
        );
        runStart = -1;
      }
    }
  }
}

// Classic Chrome Dino stepped pixel-art cloud silhouettes (matching Dino/cactus pixel language)
const CLOUD_SPRITES: string[][] = [
  // Variant 0: Classic Chrome Dino puffy cloud
  [
    '..............######................',
    '............##......##..............',
    '..........##..........##............',
    '......####..............##..........',
    '....##....................####......',
    '..##..........................##....',
    '.#..............................##..',
    '####################################',
  ],
  // Variant 1: Wide horizontal sky bank cloud
  [
    '....................######....................',
    '..................##......##..................',
    '..........########..........######............',
    '........##........................##..........',
    '....####............................####......',
    '..##....................................##....',
    '##############################################',
  ],
  // Variant 2: Compact stepped puff
  [
    '..........####..........',
    '........##....##........',
    '....####........####....',
    '..##................##..',
    '########################',
  ],
];

const CLOUD_FILLS: string[][] = [
  [
    '..............######................',
    '............##########..............',
    '..........##############............',
    '......####################..........',
    '....##########################......',
    '..##############################....',
    '.#################################..',
    '####################################',
  ],
  [
    '....................######....................',
    '..................##########..................',
    '..........########################............',
    '........############################..........',
    '....####################################......',
    '..########################################....',
    '##############################################',
  ],
  [
    '..........####..........',
    '........########........',
    '....################....',
    '..####################..',
    '########################',
  ],
];

/** Crisp pixel-art cloud matching the exact Chrome Dino visual language */
function drawSpreadCloud(ctx: CanvasRenderingContext2D, c: Cloud, palette: ThemePalette) {
  const fillRows = CLOUD_FILLS[c.variant];
  const edgeRows = CLOUD_SPRITES[c.variant];
  const px = c.px;
  const rx = Math.round(c.x);
  const ry = Math.round(c.y);

  ctx.save();
  // Soft inner cloud body
  ctx.globalAlpha = c.alpha * (palette.isLight ? 0.85 : 0.14);
  drawSprite(ctx, fillRows, rx, ry, px, palette.isLight ? '#FFFCF8' : '#CFE6E1');

  // Subtle crisp pixel outline (exact Chrome Dino aesthetic, zero muddy lines!)
  ctx.globalAlpha = c.alpha * (palette.isLight ? 0.42 : 0.24);
  drawSprite(ctx, edgeRows, rx, ry, px, palette.muted);

  // Delicate 1-row bottom underside tint for depth
  ctx.globalAlpha = c.alpha * (palette.isLight ? 0.14 : 0.12);
  const lastRow = fillRows[fillRows.length - 1];
  ctx.fillStyle = palette.isLight ? '#8A6A55' : '#3FB8C0';
  ctx.fillRect(rx + px, ry + (fillRows.length - 1) * px, Math.round((lastRow.length - 2) * px), Math.ceil(px));
  ctx.restore();
}

function readThemePalette(): ThemePalette {
  const styles = getComputedStyle(document.documentElement);
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return {
    bg: styles.getPropertyValue('--bg-alt').trim() || (isLight ? '#F3E9DE' : '#0A2021'),
    ink: styles.getPropertyValue('--text').trim() || (isLight ? '#2A1A12' : '#E4EFEC'),
    muted: styles.getPropertyValue('--muted').trim() || (isLight ? '#7A6355' : '#86A5A3'),
    accent: styles.getPropertyValue('--accent').trim() || (isLight ? '#C2500F' : '#E8864A'),
    star: styles.getPropertyValue('--star').trim() || (isLight ? '#8A6A55' : '#3FB8C0'),
    highlight: styles.getPropertyValue('--highlight').trim() || '#F2B66D',
    isLight,
  };
}

function drawDinoSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ducking: boolean,
  legFrame: number,
  crashed: boolean,
  color: string,
  eyeBg: string
) {
  const px = 2;
  ctx.save();
  if (ducking && !crashed) {
    const legs = legFrame === 0 ? DINO_DUCK_LEGS_A : DINO_DUCK_LEGS_B;
    drawSprite(ctx, [...DINO_DUCK_BASE, ...legs], x, y, px, color);
    ctx.fillStyle = eyeBg;
    ctx.fillRect(Math.floor(x + 21 * px), Math.floor(y + 1 * px), px, px);
    ctx.restore();
    return;
  }

  const legs = crashed ? DINO_LEGS_IDLE : legFrame === 0 ? DINO_LEGS_A : DINO_LEGS_B;
  drawSprite(ctx, [...DINO_STAND_BASE, ...legs], x, y, px, color);

  ctx.fillStyle = eyeBg;
  if (crashed) {
    ctx.fillRect(Math.floor(x + 12.5 * px), Math.floor(y + 1 * px), 2 * px, 2 * px);
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x + 13 * px), Math.floor(y + 1.5 * px), px, px);
  } else {
    ctx.fillRect(Math.floor(x + 13 * px), Math.floor(y + 1 * px), px, px);
  }
  ctx.restore();
}

function drawCactusSprite(ctx: CanvasRenderingContext2D, obs: Obstacle, color: string) {
  ctx.save();
  if (obs.kind === 'cactus-sm') {
    drawSprite(ctx, CACTUS_SMALL, obs.x, obs.y, 2, color);
  } else if (obs.kind === 'cactus-lg') {
    drawSprite(ctx, CACTUS_TALL, obs.x, obs.y, 2, color);
  } else {
    drawSprite(ctx, CACTUS_TALL, obs.x, obs.y, 2, color);
    drawSprite(ctx, CACTUS_SMALL, obs.x + 19, obs.y + 8, 2, color);
  }
  ctx.restore();
}

function drawPteroSprite(ctx: CanvasRenderingContext2D, obs: Obstacle, wingUp: boolean, color: string) {
  ctx.save();
  drawSprite(ctx, wingUp ? PTERO_WING_UP : PTERO_WING_DOWN, obs.x, obs.y, 1.9, color);
  ctx.restore();
}

function buildSkyClouds(w: number, groundY: number): Cloud[] {
  const skyH = Math.max(120, groundY - 76);
  return [
    { x: w * 0.02, y: Math.max(14, skyH * 0.12), variant: 1, px: 2.2, speed: 0.2, alpha: 0.92 },
    { x: w * 0.2, y: Math.max(44, skyH * 0.52), variant: 2, px: 2.0, speed: 0.34, alpha: 0.8 },
    { x: w * 0.36, y: Math.max(20, skyH * 0.24), variant: 0, px: 2.4, speed: 0.25, alpha: 0.9 },
    { x: w * 0.53, y: Math.max(54, skyH * 0.66), variant: 2, px: 1.8, speed: 0.4, alpha: 0.72 },
    { x: w * 0.66, y: Math.max(16, skyH * 0.16), variant: 1, px: 2.4, speed: 0.18, alpha: 0.92 },
    { x: w * 0.82, y: Math.max(40, skyH * 0.48), variant: 0, px: 2.0, speed: 0.31, alpha: 0.84 },
    { x: w * 0.96, y: Math.max(22, skyH * 0.28), variant: 2, px: 2.1, speed: 0.28, alpha: 0.8 },
    { x: w * 1.12, y: Math.max(48, skyH * 0.58), variant: 1, px: 2.0, speed: 0.36, alpha: 0.86 },
  ];
}

export function DinoRunnerGame() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreElRef = useRef<HTMLSpanElement>(null);
  const hiElRef = useRef<HTMLSpanElement>(null);

  const [mode, setMode] = useState<GameMode>('auto');

  const sizeRef = useRef({ w: 720, h: 320, groundY: 282, dinoX: 390 });
  const themeRef = useRef<ThemePalette>({
    bg: '#0A2021',
    ink: '#E4EFEC',
    muted: '#86A5A3',
    accent: '#E8864A',
    star: '#3FB8C0',
    highlight: '#F2B66D',
    isLight: false,
  });
  const modeRef = useRef<GameMode>('auto');
  const cursorInsideRef = useRef(false);
  const lastInputTypeRef = useRef<'mouse' | 'touch' | 'none'>('none');
  const lastManualInputRef = useRef(0);
  const dinoYRef = useRef(282 - 40);
  const velYRef = useRef(0);
  const duckingRef = useRef(false);
  const speedRef = useRef(BASE_SPEED);
  const distanceRef = useRef(0);
  const lastScoreRef = useRef(0);
  const hiRef = useRef<number>(0);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const nextSpawnDistRef = useRef(190);
  const cloudsRef = useRef<Cloud[]>([]);
  const groundOffsetRef = useRef(0);
  const animTimeRef = useRef(0);
  const glitchStartRef = useRef(0);
  const lastFrameRef = useRef(0);

  const formatScore = (n: number) => String(n).padStart(5, '0');

  const syncScoreDOM = useCallback((scoreVal: number, hiVal?: number) => {
    if (scoreElRef.current) {
      scoreElRef.current.textContent = formatScore(scoreVal);
    }
    if (hiVal !== undefined && hiElRef.current) {
      hiElRef.current.textContent = `HI ${formatScore(hiVal)}`;
    }
  }, []);

  const resetRun = useCallback(
    (nextMode: 'auto' | 'manual') => {
      const { groundY } = sizeRef.current;
      dinoYRef.current = groundY - 40;
      velYRef.current = 0;
      duckingRef.current = false;
      speedRef.current = BASE_SPEED;
      distanceRef.current = 0;
      lastScoreRef.current = 0;
      obstaclesRef.current = [];
      nextSpawnDistRef.current = 175;
      syncScoreDOM(0);
      setMode(nextMode);
      modeRef.current = nextMode;
    },
    [syncScoreDOM]
  );

  const triggerManualJump = useCallback(
    (forceTouch = false) => {
      if (!forceTouch && !cursorInsideRef.current) return;
      if (modeRef.current === 'gameover') {
        resetRun('manual');
        return;
      }
      if (modeRef.current === 'auto') {
        setMode('manual');
        modeRef.current = 'manual';
      }
      const standingTop = sizeRef.current.groundY - 40;
      if (dinoYRef.current >= standingTop - 1) {
        velYRef.current = JUMP_VELOCITY;
        duckingRef.current = false;
      }
    },
    [resetRun]
  );

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;
    const parentSection = wrapper.parentElement;
    if (!parentSection) return;

    themeRef.current = readThemePalette();
    const themeObserver = new MutationObserver(() => {
      themeRef.current = readThemePalette();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    try {
      const saved = localStorage.getItem(HI_KEY);
      hiRef.current = saved ? Math.max(0, Number.parseInt(saved, 10) || 0) : 0;
    } catch {
      hiRef.current = 0;
    }
    syncScoreDOM(0, hiRef.current);

    const resize = () => {
      const parentRect = parentSection.getBoundingClientRect();
      const totalW = Math.max(320, Math.round(parentRect.width));
      const isMobile = totalW < 768;
      const wrapRect = wrapper.getBoundingClientRect();
      const h = isMobile ? Math.max(130, Math.round(wrapRect.height)) : Math.max(220, Math.round(parentRect.height));
      const w = isMobile ? totalW : Math.round(totalW * 0.68);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const groundY = isMobile ? h - 26 : h - 36;
      const dinoX = isMobile ? Math.round(w * 0.16) : Math.round(w * 0.56);
      const prevGroundY = sizeRef.current.groundY;
      sizeRef.current = { w, h, groundY, dinoX };

      if (dinoYRef.current >= prevGroundY - 42 || isMobile) {
        dinoYRef.current = groundY - 40;
      }
      if (cloudsRef.current.length === 0) {
        cloudsRef.current = buildSkyClouds(w, groundY);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parentSection);

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cursorInsideRef.current = true;
      lastInputTypeRef.current = 'mouse';
      if (modeRef.current === 'auto') {
        setMode('manual');
        modeRef.current = 'manual';
      }
    };

    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cursorInsideRef.current = false;
      duckingRef.current = false;
      const touchStillActive =
        lastInputTypeRef.current === 'touch' && performance.now() - lastManualInputRef.current < TOUCH_IDLE_TO_AUTO_MS;
      if (modeRef.current === 'gameover') {
        resetRun(touchStillActive ? 'manual' : 'auto');
      } else if (!touchStillActive) {
        setMode('auto');
        modeRef.current = 'auto';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, input, textarea, select')) return;
      if (e.pointerType === 'mouse') {
        lastInputTypeRef.current = 'mouse';
        lastManualInputRef.current = performance.now();
        if (cursorInsideRef.current) {
          triggerManualJump(false);
        }
        return;
      }
      lastInputTypeRef.current = 'touch';
      lastManualInputRef.current = performance.now();
      triggerManualJump(true);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!cursorInsideRef.current) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;

      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        lastManualInputRef.current = performance.now();
        triggerManualJump(false);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        lastManualInputRef.current = performance.now();
        duckingRef.current = true;
        if (dinoYRef.current < sizeRef.current.groundY - 40) {
          velYRef.current = Math.max(velYRef.current, 7);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        duckingRef.current = false;
      }
    };

    parentSection.addEventListener('pointerenter', onPointerEnter);
    parentSection.addEventListener('pointerleave', onPointerLeave);
    parentSection.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId = 0;

    const spawnObstacle = (currentScore: number) => {
      const { w, groundY } = sizeRef.current;
      const allowPtero = currentScore >= 70 && Math.random() < 0.3;
      if (allowPtero) {
        const heights = [groundY - 24, groundY - 44, groundY - 62];
        const py = heights[Math.floor(Math.random() * heights.length)];
        obstaclesRef.current.push({
          kind: 'ptero',
          x: w + 18,
          y: py,
          w: 38,
          h: 16,
        });
      } else {
        const roll = Math.random();
        if (roll < 0.38) {
          obstaclesRef.current.push({
            kind: 'cactus-sm',
            x: w + 18,
            y: groundY - 24,
            w: 16,
            h: 24,
          });
        } else if (roll < 0.74) {
          obstaclesRef.current.push({
            kind: 'cactus-lg',
            x: w + 18,
            y: groundY - 32,
            w: 20,
            h: 32,
          });
        } else {
          obstaclesRef.current.push({
            kind: 'cactus-group',
            x: w + 18,
            y: groundY - 32,
            w: 35,
            h: 32,
          });
        }
      }
      const minGap = Math.max(155, 245 - speedRef.current * 8);
      nextSpawnDistRef.current = minGap + Math.random() * 145;
    };

    lastFrameRef.current = performance.now();

    const loop = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const elapsed = now - lastFrameRef.current;
      lastFrameRef.current = now;
      const dt = Math.min(2.2, Math.max(0.4, elapsed / 16.667));
      animTimeRef.current += elapsed;

      const theme = themeRef.current;
      const { w, h, groundY, dinoX } = sizeRef.current;
      const standingTop = groundY - 40;

      if (modeRef.current === 'gameover' && now - glitchStartRef.current >= GLITCH_DURATION_MS) {
        const touchStillActive =
          lastInputTypeRef.current === 'touch' && now - lastManualInputRef.current < TOUCH_IDLE_TO_AUTO_MS;
        resetRun(cursorInsideRef.current || touchStillActive ? 'manual' : 'auto');
      }

      if (
        modeRef.current === 'manual' &&
        !cursorInsideRef.current &&
        lastInputTypeRef.current === 'touch' &&
        now - lastManualInputRef.current >= TOUCH_IDLE_TO_AUTO_MS &&
        dinoYRef.current >= standingTop - 1
      ) {
        duckingRef.current = false;
        setMode('auto');
        modeRef.current = 'auto';
      }

      const activeMode = modeRef.current;
      const activeRunning = activeMode === 'auto' || activeMode === 'manual';
      const isCrashed = activeMode === 'gameover';

      if (activeRunning) {
        if (activeMode === 'auto') {
          const ahead = obstaclesRef.current.find((obs) => obs.x + obs.w >= dinoX + 4);
          const leadDist = 66 + speedRef.current * 8.4;
          if (ahead && ahead.x - dinoX < leadDist) {
            if (ahead.kind === 'ptero' && ahead.y < groundY - 32) {
              duckingRef.current = true;
            } else if (dinoYRef.current >= standingTop - 1) {
              velYRef.current = JUMP_VELOCITY;
              duckingRef.current = false;
            }
          } else {
            duckingRef.current = false;
          }
        }

        velYRef.current += GRAVITY * dt;
        dinoYRef.current += velYRef.current * dt;
        if (dinoYRef.current >= standingTop) {
          dinoYRef.current = standingTop;
          velYRef.current = 0;
        }

        speedRef.current = Math.min(MAX_SPEED, speedRef.current + 0.0011 * dt);
        distanceRef.current += speedRef.current * 0.14 * dt;
        const currentScore = Math.floor(distanceRef.current);
        if (currentScore !== lastScoreRef.current) {
          lastScoreRef.current = currentScore;
          syncScoreDOM(currentScore);
        }

        groundOffsetRef.current = (groundOffsetRef.current + speedRef.current * dt) % 24;

        // Pixel-art clouds spanning evenly across the entire sky
        for (const c of cloudsRef.current) {
          c.x -= c.speed * dt;
          const cw = CLOUD_SPRITES[c.variant][0].length * c.px;
          if (c.x + cw < -16) {
            c.x = w + 18 + Math.random() * 64;
            const skyH = Math.max(120, groundY - 76);
            c.y = 14 + Math.random() * (skyH - 28);
          }
        }

        nextSpawnDistRef.current -= speedRef.current * dt;
        if (nextSpawnDistRef.current <= 0) {
          spawnObstacle(currentScore);
        }

        const nextObs: Obstacle[] = [];
        for (const obs of obstaclesRef.current) {
          obs.x -= speedRef.current * dt;
          if (obs.x + obs.w > -30) {
            nextObs.push(obs);
          }
        }
        obstaclesRef.current = nextObs;

        if (activeMode === 'manual') {
          const isAirborne = dinoYRef.current < standingTop - 1;
          const isDucking = duckingRef.current && !isAirborne;
          const dinoBox = isDucking
            ? { x: dinoX + 6, y: groundY - 18, w: 38, h: 14 }
            : { x: dinoX + 8, y: dinoYRef.current + 6, w: 22, h: 30 };

          for (const obs of obstaclesRef.current) {
            const hit =
              dinoBox.x < obs.x + obs.w - 4 &&
              dinoBox.x + dinoBox.w > obs.x + 4 &&
              dinoBox.y < obs.y + obs.h - 4 &&
              dinoBox.y + dinoBox.h > obs.y + 4;

            if (hit) {
              glitchStartRef.current = now;
              setMode('gameover');
              modeRef.current = 'gameover';
              if (currentScore > hiRef.current) {
                hiRef.current = currentScore;
                syncScoreDOM(currentScore, currentScore);
                try {
                  localStorage.setItem(HI_KEY, String(currentScore));
                } catch {
                  // ignore
                }
              }
              break;
            }
          }
        }
      }

      // --- RENDER ---
      ctx.clearRect(0, 0, w, h);

      const glitchActive = isCrashed && now - glitchStartRef.current < GLITCH_DURATION_MS;
      const glitchProgress = glitchActive ? 1 - (now - glitchStartRef.current) / GLITCH_DURATION_MS : 0;

      ctx.save();
      if (glitchActive) {
        const shakeX = (Math.random() - 0.5) * 9 * glitchProgress;
        const shakeY = (Math.random() - 0.5) * 4 * glitchProgress;
        ctx.translate(shakeX, shakeY);
      }

      // Beautified wide-spread clouds
      for (const c of cloudsRef.current) {
        drawSpreadCloud(ctx, c, theme);
      }

      // Ground horizon line & scrolling pebbles
      ctx.strokeStyle = theme.muted;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      ctx.fillStyle = theme.muted;
      for (let gx = -groundOffsetRef.current; gx < w; gx += 24) {
        ctx.fillRect(Math.floor(gx), groundY + 5, 4, 1.5);
        ctx.fillRect(Math.floor(gx + 11), groundY + 9, 2.5, 1.5);
      }
      ctx.globalAlpha = 1;

      // Classic Chrome Dino cacti & pterodactyls
      const wingUp = Math.floor(animTimeRef.current / 145) % 2 === 0;
      for (const obs of obstaclesRef.current) {
        if (obs.kind === 'ptero') {
          drawPteroSprite(ctx, obs, wingUp, theme.star);
        } else {
          drawCactusSprite(ctx, obs, theme.accent);
        }
      }

      // Classic Chrome Dino T-Rex
      const isAirborne = dinoYRef.current < standingTop - 1;
      const isDucking = duckingRef.current && !isAirborne;
      const dinoDrawY = isDucking ? groundY - 20 : dinoYRef.current;
      const legFrame = activeRunning && !isAirborne ? Math.floor(animTimeRef.current / 85) % 2 : 0;

      if (glitchActive) {
        ctx.globalAlpha = 0.5;
        drawDinoSprite(ctx, dinoX - 5 * glitchProgress, dinoDrawY, isDucking, legFrame, true, theme.star, theme.bg);
        drawDinoSprite(ctx, dinoX + 5 * glitchProgress, dinoDrawY, isDucking, legFrame, true, theme.accent, theme.bg);
        ctx.globalAlpha = 1;
      }

      drawDinoSprite(ctx, dinoX, dinoDrawY, isDucking, legFrame, isCrashed, theme.ink, theme.bg);
      ctx.restore();

      // Crisp frame-tear glitch slices on Game Over
      if (glitchActive) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        for (let i = 0; i < 7; i += 1) {
          const sy = Math.floor(Math.random() * h);
          const sh = Math.floor(4 + Math.random() * 14);
          const dx = (Math.random() - 0.5) * 26 * glitchProgress;
          ctx.drawImage(canvas, 0, sy * dpr, w * dpr, sh * dpr, dx, sy, w, sh);
        }

        ctx.save();
        if (glitchProgress > 0.84) {
          ctx.globalAlpha = (glitchProgress - 0.84) * 1.4;
          ctx.fillStyle = theme.accent;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.fillStyle = theme.muted;
        ctx.globalAlpha = 0.08 * glitchProgress;
        for (let y = 0; y < h; y += 4) {
          ctx.fillRect(0, y, w, 1);
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      themeObserver.disconnect();
      parentSection.removeEventListener('pointerenter', onPointerEnter);
      parentSection.removeEventListener('pointerleave', onPointerLeave);
      parentSection.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [resetRun, syncScoreDOM, triggerManualJump]);

  return (
    <div
      ref={wrapperRef}
      className="dino-fade-mask pointer-events-none relative mt-5 h-[148px] w-full overflow-hidden md:absolute md:inset-y-0 md:right-0 md:z-[1] md:mt-0 md:flex md:h-auto md:w-[68%] md:justify-end"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      <div className="absolute top-1.5 right-4 flex items-center gap-2.5 font-mono text-[10px] tracking-[0.08em] tabular-nums sm:right-6 md:top-auto md:bottom-2.5">
        <span className="inline-flex items-center gap-1.5 text-muted">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              mode === 'manual' ? 'motion-safe:animate-pulse bg-star' : mode === 'gameover' ? 'bg-highlight' : 'bg-accent'
            }`}
          />
          <span className="uppercase">
            {mode === 'auto' ? (
              'Auto'
            ) : mode === 'gameover' ? (
              'Glitch · Restarting'
            ) : (
              <>
                <span className="hidden md:inline">Space / Click · ↓ Duck</span>
                <span className="md:hidden">Manual · Tap to jump</span>
              </>
            )}
          </span>
        </span>
        <span ref={hiElRef} className="text-muted/70">HI 00000</span>
        <span ref={scoreElRef} className="font-semibold text-accent">00000</span>
      </div>
    </div>
  );
}
