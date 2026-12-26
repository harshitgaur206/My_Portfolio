import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Feather,
  Headphones,
  Sparkles,
  X,
} from 'lucide-react';
import { SectionLabel } from '../components/SectionLabel';
import { SectionRail, RailSection } from '../components/SectionRail';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { UniverseLandingStage } from '../components/life/UniverseLandingStage';
import { LifeLoadingScreen } from '../components/life/LifeLoadingScreen';
import { InteractiveEarthGlobe } from '../components/life/InteractiveEarthGlobe';
import { LadakhBikeGame } from '../components/life/LadakhBikeGame';
import { PeacefulMusicBoy } from '../components/life/PeacefulMusicBoy';
import { SpotifyTrackCard } from '../components/life/SpotifyTrackCard';
import { NowPlayingDiscCard } from '../components/life/NowPlayingDiscCard';
import { FLOATING_MUSIC_SYMBOLS, SPOTIFY_TRACKS } from '../content/music';
import { useSpotifyTurntable } from '../hooks/useSpotifyTurntable';

const PREVIEW_TRACKS = SPOTIFY_TRACKS.slice(0, 4);

const LIFE_SECTIONS: RailSection[] = [
  { id: 'life-top', code: '00', label: 'Orbit' },
  { id: 'globe', code: '01', label: 'Wishlist' },
  { id: 'ladakh', code: '02', label: 'Ladakh' },
  { id: 'blogs', code: '03', label: 'Writings' },
  { id: 'poetry', code: '04', label: 'Poetry' },
  { id: 'music', code: '05', label: 'Music' },
];

/* -------------------------------------------------------------------------- */
/*  Data: Deep Science & Spirit Questions, Human Writings & Poetry            */
/* -------------------------------------------------------------------------- */

type QuestionLens = 'All' | 'Science' | 'Spirit';

interface DeepQuestion {
  id: string;
  index: string;
  lens: Exclude<QuestionLens, 'All'>;
  q: string;
  a: string;
}

const CURIOSITY_QUESTIONS: DeepQuestion[] = [
  {
    id: 'time-arrow',
    index: '01',
    lens: 'Science',
    q: 'Is time actually flowing — or are we only remembering one direction?',
    a: 'Physics treats past and future almost identically. Only entropy and memory pull an arrow across the dark. Maybe time doesn’t carry us away at all — maybe we just walk through it carrying a lantern that only lights what is behind us.',
  },
  {
    id: 'witness',
    index: '02',
    lens: 'Spirit',
    q: 'Who is the one listening when the mind finally goes quiet?',
    a: 'We spend years identifying with the voice inside our head — its worries, plans, and old arguments. Yet in rare moments of deep stillness, the voice pauses, and something calm and unbroken is still there, simply watching.',
  },
  {
    id: 'starlight-eyes',
    index: '03',
    lens: 'Science',
    q: 'How did blind starlight evolve eyes to wonder back at itself?',
    a: 'Every iron atom in your blood was forged inside a dying star billions of years ago. Somehow dust cooled, remembered how to breathe, learned to miss people, and looked back up at the sky asking where it came from.',
  },
  {
    id: 'peace-wanting',
    index: '04',
    lens: 'Spirit',
    q: 'Do we find peace by getting what we want, or by needing less of it?',
    a: 'Every achieved goal buys a surprisingly brief quiet before the mind moves the horizon again. Real peace feels less like winning a race and more like stepping off the track long enough to notice you already arrived somewhere warm.',
  },
  {
    id: 'grief-physics',
    index: '05',
    lens: 'Science',
    q: 'If the brain is just electricity in saltwater, where does grief sit?',
    a: 'We can map neurons firing, name every hormone, and simulate circuits. Still, no equation captures the exact weight of an empty chair or a song that suddenly makes a room feel ten years ago.',
  },
  {
    id: 'wide-sky',
    index: '06',
    lens: 'Spirit',
    q: 'Why does a wide sky make every problem feel smaller and every breath fuller?',
    a: 'Because ego needs small rooms to echo. Step beneath a thousand quiet stars or a mountain pass, and your chest remembers how brief and ridiculously precious it is to simply be awake here right now.',
  },
];

type BlogCategory = 'All' | 'Wonder' | 'Life' | 'Reflections';

interface BlogPost {
  id: string;
  title: string;
  category: Exclude<BlogCategory, 'All'>;
  readTime: string;
  date: string;
  excerpt: string;
  content: string[];
  tags: string[];
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'small-under-a-clear-sky',
    title: 'On Feeling Small Under a Clear Sky',
    category: 'Wonder',
    readTime: '3 min read',
    date: 'Personal Note',
    excerpt: 'Stepping outside after a frustrating night, looking up at Orion, and feeling the strange relief of being tiny.',
    tags: ['Night Sky', 'Perspective'],
    content: [
      'There is a specific kind of exhaustion that only shows up around 2 AM, when you have been staring at the same stubborn problem for hours and your brain refuses to quit. One night I just closed the lid, walked up to the roof without my phone, and looked straight up.',
      'Orion was tilted right above the haze, completely unbothered by my deadlines, my doubts, or whether I figured anything out before morning. Light that left those stars centuries ago was landing quietly on my face.',
      'People talk about feeling small as if it is scary. Most nights, I find it the gentlest relief in the world. If the universe can hold that much silence without rushing, I can probably forgive myself for taking a little longer too.',
    ],
  },
  {
    id: 'weight-of-becoming',
    title: 'The Quiet Weight of Becoming Someone',
    category: 'Life',
    readTime: '4 min read',
    date: 'Personal Note',
    excerpt: 'That awkward in-between season where who you were feels too small and who you’re becoming still feels borrowed.',
    tags: ['Growth', 'Early Twenties'],
    content: [
      'Nobody really warns you that growing up feels less like a montage and more like standing in a doorway with one foot in an old habit and the other hovering over something unfamiliar.',
      'Some days I feel strangely confident — like I understand the direction my life is tilting. Two days later, one honest conversation or one quiet evening reminds me how much I am still guessing in real time.',
      'I am learning not to rush out of this season. Almost everything real — patience, taste, kindness, self-respect — seems to grow slowly in the parts nobody claps for.',
    ],
  },
  {
    id: 'people-who-think-slowly',
    title: 'Why I Value People Who Think Slowly',
    category: 'Reflections',
    readTime: '3 min read',
    date: 'Personal Note',
    excerpt: 'The loudest rooms rarely hold the truest thoughts. There is real warmth in unhurried silence and honest pauses.',
    tags: ['People', 'Stillness'],
    content: [
      'We live inside feeds that reward instant opinions. Everything wants a reaction in three seconds — hot takes, certainty, noise. After a while, even our own friendships start to feel like we are rushing through conversations just to reply.',
      'The people I trust most rarely answer immediately. They listen all the way through, let a beat of silence sit in the room without scrambling to fill it, and then say something simple that stays with you for a week.',
      'Slowness is not hesitation. Most of the time, it is just care.',
    ],
  },
];

interface Poem {
  id: string;
  num: string;
  title: string;
  mood: string;
  stanzas: string[][];
}

const POEMS: Poem[] = [
  {
    id: 'stardust-and-chai',
    num: '01',
    title: 'Stardust & Chai',
    mood: 'Rooftop · Late Night',
    stanzas: [
      [
        'The tea went cold between two questions,',
        'the street forgot its name below,',
        'and every star above the parapet',
        'was speaking light from long ago.',
      ],
      [
        'I used to think the sky was distant,',
        'a ceiling stitched in silver dust —',
        'until I learned the iron in my pulse',
        'was once a sun that learned to trust.',
      ],
      [
        'So if I sit too long in silence,',
        'don’t call it lonely, don’t call it late —',
        'some nights the soul just steps outside',
        'to let the quiet recalibrate.',
      ],
    ],
  },
  {
    id: 'for-ma',
    num: '02',
    title: 'For Ma',
    mood: 'Memory · Always Here',
    stanzas: [
      [
        'I still catch myself reaching for your voice',
        'when a day turns heavy, or a small win shines —',
        'forgetting for a heartbeat that the room is quiet,',
        'remembering how your warmth outlives the time.',
      ],
      [
        'You live in the patience I try to keep,',
        'in the way I ask if someone has eaten well,',
        'in the gentleness left inside ordinary mornings,',
        'and every soft prayer I never learned to spell.',
      ],
      [
        'Nothing truly leaves that loved this deeply;',
        'it simply changes how it stays beside —',
        'less in the footsteps down the hallway,',
        'more in the steady light inside.',
      ],
    ],
  },
  {
    id: 'between-two-breaths',
    num: '03',
    title: 'Between Two Breaths',
    mood: 'Science · Stillness',
    stanzas: [
      [
        'Atoms never really touch,',
        'they only hum across the space —',
        'yet somehow two imperfect hearts',
        'still call a fleeting warmth embrace.',
      ],
      [
        'The universe expands in silence,',
        'each galaxy a drifting boat;',
        'still we light lamps on tiny windows',
        'and whisper hope into the note.',
      ],
      [
        'Between the inhale and the rest,',
        'no clock can measure what we keep —',
        'just wonder, bright enough to wake,',
        'and peace, deep enough to sleep.',
      ],
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export function LifePage() {
  useDocumentTitle(
    'Life Apart From Work — Harshit Gaur',
    'An interactive universe of curiosity, galaxies, Earth orbits, astronomy, field notes, and late-night soundtracks.'
  );

  const [activeQuestionId, setActiveQuestionId] = useState<string>(CURIOSITY_QUESTIONS[0].id);
  const [questionLens, setQuestionLens] = useState<QuestionLens>('All');
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const [activePoemId, setActivePoemId] = useState<string>(POEMS[0].id);
  const [poetryOpen, setPoetryOpen] = useState(false);
  const [showLoader, setShowLoader] = useState<boolean>(() =>
    typeof window !== 'undefined' ? !window.location.hash : true
  );

  // Blogs state
  const [blogFilter, setBlogFilter] = useState<BlogCategory>('All');
  const [openPost, setOpenPost] = useState<BlogPost | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeModalBtnRef = useRef<HTMLButtonElement>(null);
  const lastPostTriggerRef = useRef<HTMLButtonElement | null>(null);

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Theme sync for Spotify embed cards
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') !== 'light' : true
  );
  const turntable = useSpotifyTurntable(PREVIEW_TRACKS);

  useEffect(() => {
    const sync = () => {
      setIsDarkTheme(document.documentElement.getAttribute('data-theme') !== 'light');
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => obs.disconnect();
  }, []);

  const filteredPosts = useMemo(() => {
    if (blogFilter === 'All') return BLOG_POSTS;
    return BLOG_POSTS.filter((p) => p.category === blogFilter);
  }, [blogFilter]);

  useEffect(() => {
    if (!openPost) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeModalBtnRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenPost(null);
        lastPostTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [openPost]);

  useEffect(() => {
    setReadProgress(0);
  }, [openPost]);

  const handleModalScroll = () => {
    const el = modalRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setReadProgress(max <= 0 ? 1 : Math.min(1, el.scrollTop / max));
  };

  const visibleQuestions = useMemo(() => {
    if (questionLens === 'All') return CURIOSITY_QUESTIONS;
    return CURIOSITY_QUESTIONS.filter((q) => q.lens === questionLens);
  }, [questionLens]);

  const activeQuestion =
    visibleQuestions.find((q) => q.id === activeQuestionId) ?? null;
  const activePoem = POEMS.find((p) => p.id === activePoemId) ?? POEMS[0];
  const activePoemIdx = POEMS.findIndex((p) => p.id === activePoem.id);

  return (
    <div className="relative isolate bg-bg pb-24">
      {showLoader && <LifeLoadingScreen onComplete={() => setShowLoader(false)} />}
      {!showLoader && <SectionRail sections={LIFE_SECTIONS} />}
      {/* ==================================================================== */}
      {/* HERO: Unified Galaxy Landing Stage (4 repos combined)                */}
      {/* ==================================================================== */}
      <div id="life-top" className="scroll-mt-0">
        <UniverseLandingStage />
      </div>

      {/* All lower sections float cleanly at z-10 above the scattering starfield */}
      <div className="relative z-10">

      {/* ==================================================================== */}
      {/* SECTION 01: INTERACTIVE 3D DOTTED EARTH GLOBE                        */}
      {/* ==================================================================== */}
      <section id="globe" className="container-star scroll-mt-24 pt-20 md:pt-24">
        <div className="mb-8">
          <SectionLabel index="01" label="Wish List · World" />
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Places on My Wishlist
          </h2>
          <p className="mt-2.5 max-w-xl font-display text-base italic leading-relaxed text-muted sm:text-[17px]">
            &ldquo;Not all those who wander are lost — some are just chasing horizons they haven&apos;t mapped yet.&rdquo;
          </p>
        </div>

        <InteractiveEarthGlobe />
      </section>

      {/* ==================================================================== */}
      {/* SECTION 02: LADAKH RIDE — Full-Bleed Faded Flags & Bike Game         */}
      {/* ==================================================================== */}
      <section id="ladakh" className="scroll-mt-24 pt-24">
        <div className="container-star mb-6">
          <SectionLabel index="02" label="Road Trip · Ladakh" />
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Ride With Me Through Ladakh Passes
          </h2>
          <p className="mt-2.5 max-w-xl font-display text-base italic leading-relaxed text-muted sm:text-[17px]">
            &ldquo;Somewhere between the roar of the engine and the silence of the mountains, you find yourself.&rdquo;
          </p>
        </div>

        <LadakhBikeGame />
      </section>

      {/* ==================================================================== */}
      {/* SECTION 03: DEEP QUESTIONS, HUMAN WRITINGS & POETRY                  */}
      {/* ==================================================================== */}
      <section id="blogs" className="container-star scroll-mt-24 pt-24">
        {/* Collapsible Split Editorial Inquiry Panel: Science & Spiritual Questions */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45 }}
          style={{ boxShadow: 'var(--shadow-card)' }}
          className="relative mb-14 overflow-hidden rounded-[24px] border border-line-strong bg-surface"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-star via-accent to-transparent"
          />

          <button
            type="button"
            onClick={() => setQuestionsOpen((v) => !v)}
            aria-expanded={questionsOpen}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-soft/55 sm:px-7 sm:py-5"
          >
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Questions That Keep Me Awake</span>
              </span>
              <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Where science meets stillness
              </h2>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line-strong bg-surface-soft px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
              <span className="hidden sm:inline">{questionsOpen ? 'Collapse' : 'Open'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  questionsOpen ? 'rotate-180 text-accent' : ''
                }`}
              />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {questionsOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden border-t border-line"
              >
                <div className="p-4 sm:p-7">
                  {/* Lens filter bar */}
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex w-fit items-center gap-1 rounded-full border border-line bg-surface-soft p-1">
                      {(['All', 'Science', 'Spirit'] as const).map((lens) => {
                        const active = questionLens === lens;
                        return (
                          <button
                            key={lens}
                            type="button"
                            onClick={() => setQuestionLens(lens)}
                            className={`rounded-full px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition ${
                              active
                                ? 'bg-ink font-semibold text-bg'
                                : 'text-muted hover:text-ink'
                            }`}
                          >
                            {lens}
                          </button>
                        );
                      })}
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                      Click any card to read the note
                    </span>
                  </div>

                  {/* Balanced 2-column interactive accordion-card grid */}
                  <div className="grid items-start gap-3.5 md:grid-cols-2">
                    {visibleQuestions.map((item) => {
                      const active = item.id === activeQuestion?.id;
                      const isScience = item.lens === 'Science';
                      return (
                        <motion.button
                          key={item.id}
                          layout
                          type="button"
                          onClick={() => setActiveQuestionId(active ? '' : item.id)}
                          aria-expanded={active}
                          className={`group flex w-full flex-col rounded-2xl border p-5 text-left transition-all duration-200 ${
                            active
                              ? isScience
                                ? 'border-star-border bg-star-soft/55 shadow-[var(--shadow-card)]'
                                : 'border-accent-border bg-accent-soft/55 shadow-[var(--shadow-card)]'
                              : 'border-line bg-surface-soft/75 hover:-translate-y-0.5 hover:border-line-strong'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.1em]">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 ${
                                isScience
                                  ? 'border-star-border bg-surface text-star'
                                  : 'border-accent-border bg-surface text-accent'
                              }`}
                            >
                              <span>{item.index}</span>
                              <span>·</span>
                              <span>{item.lens}</span>
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 text-muted transition-transform duration-200 ${
                                active ? 'rotate-180 text-accent' : 'group-hover:text-ink'
                              }`}
                            />
                          </div>

                          <h3 className="mt-3.5 font-display text-[15.5px] font-semibold leading-snug text-ink sm:text-[16.5px]">
                            {item.q}
                          </h3>

                          <AnimatePresence initial={false}>
                            {active && (
                              <motion.p
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                                className={`overflow-hidden border-t pt-3.5 mt-3.5 font-serif text-[14.5px] italic leading-[1.78] text-muted sm:text-[15px] ${
                                  isScience ? 'border-star-border/60' : 'border-accent-border/60'
                                }`}
                              >
                                &ldquo;{item.a}&rdquo;
                              </motion.p>
                            )}
                          </AnimatePresence>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Human Writings Section */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <SectionLabel index="03" label="Writings & Honest Notes" />
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Writing &amp; Quiet Notes
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">
              Unpolished thoughts about growing up, late nights, people, and learning to pause in a noisy world.
            </p>
          </div>

          {/* Animated Category Filter Tabs */}
          <div className="inline-flex w-fit flex-wrap items-center gap-1 rounded-full border border-line bg-surface p-1">
            {(['All', 'Wonder', 'Life', 'Reflections'] as const).map((cat) => {
              const active = blogFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBlogFilter(cat)}
                  className={`relative rounded-full px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em] transition-colors ${
                    active ? 'text-accent-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="life-blog-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-accent"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredPosts.map((post, idx) => (
              <motion.article
                key={post.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ y: -5 }}
                style={{ boxShadow: 'var(--shadow-card)' }}
                className="group relative overflow-hidden rounded-[24px] border border-line bg-surface transition-colors hover:border-accent/55"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    lastPostTriggerRef.current = e.currentTarget;
                    setOpenPost(post);
                  }}
                  className="flex h-full w-full flex-col justify-between p-6 text-left focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
                >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-accent to-star transition-transform duration-300 group-hover:scale-x-100"
                />

                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em]">
                    <span className="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-accent">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted">
                      <Clock className="h-3 w-3" />
                      <span>{post.readTime}</span>
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold leading-snug text-ink transition-colors group-hover:text-accent">
                    {post.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-muted sm:text-[13px]">{post.excerpt}</p>
                </div>

                <div className="mt-5 flex w-full items-center justify-between border-t border-line pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 2).map((t) => (
                      <span key={t} className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-muted">
                        #{t}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-accent">
                    <span>Read</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
                </button>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 04: COLLAPSIBLE POETRY FOLIO                                 */}
      {/* ==================================================================== */}
      <section id="poetry" className="container-star scroll-mt-24 pt-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45 }}
          style={{ boxShadow: 'var(--shadow-card)' }}
          className="relative overflow-hidden rounded-[24px] border border-line-strong bg-surface/92"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent/65 to-transparent"
          />

          <button
            type="button"
            onClick={() => setPoetryOpen((v) => !v)}
            aria-expanded={poetryOpen}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-soft/55 sm:px-7 sm:py-5"
          >
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-star">
                <Feather className="h-3.5 w-3.5" />
                <span>04 · Poetry · After Midnight</span>
              </span>
              <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Lines Written After Midnight
              </h2>
            </div>

            <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line-strong bg-surface-soft px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
              <span className="hidden sm:inline">{poetryOpen ? 'Collapse' : 'Open'}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${
                  poetryOpen ? 'rotate-180 text-accent' : ''
                }`}
              />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {poetryOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden border-t border-line"
              >
                <div className="relative p-5 sm:p-8">
                  {/* Soft ambient chapbook backdrop */}
                  <div
                    aria-hidden="true"
                    className="blueprint-grid pointer-events-none absolute inset-0 opacity-35"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 75% 30%, var(--accent-soft), transparent 52%), radial-gradient(circle at 18% 75%, var(--star-soft), transparent 50%)',
                    }}
                  />

                  <div className="relative z-10 grid items-stretch gap-5 lg:grid-cols-12 lg:gap-7">
                    {/* Left 4 cols: Interactive poem index cards + quiet moon motif */}
                    <div className="flex flex-col justify-between gap-4 lg:col-span-4">
                      <div className="flex flex-col gap-2.5">
                        {POEMS.map((poem) => {
                          const active = poem.id === activePoem.id;
                          return (
                            <button
                              key={poem.id}
                              type="button"
                              onClick={() => setActivePoemId(poem.id)}
                              className={`group flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all duration-200 ${
                                active
                                  ? 'border-accent-border bg-accent-soft/75 shadow-[var(--shadow-card)]'
                                  : 'border-line bg-surface/80 hover:-translate-y-0.5 hover:border-star-border'
                              }`}
                            >
                              <div className="min-w-0">
                                <span
                                  className={`font-mono text-[9.5px] uppercase tracking-[0.1em] ${
                                    active ? 'text-accent' : 'text-star'
                                  }`}
                                >
                                  {poem.num} · {poem.mood}
                                </span>
                                <p className="mt-1 font-display text-base font-bold tracking-tight text-ink">
                                  {poem.title}
                                </p>
                                <p className="mt-1 truncate font-serif text-xs italic text-muted">
                                  {poem.stanzas[0][0]}
                                </p>
                              </div>
                              <Feather
                                className={`mt-1 h-3.5 w-3.5 shrink-0 transition-colors ${
                                  active ? 'text-accent' : 'text-line-strong group-hover:text-star'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>

                      {/* Subtle decorative crescent & stars bookmark */}
                      <div className="hidden items-center gap-3 rounded-2xl border border-line bg-surface/65 px-4 py-3 lg:flex">
                        <svg viewBox="0 0 36 36" className="h-8 w-8 shrink-0" aria-hidden="true">
                          <path
                            d="M22 6 A12 12 0 1 0 30 24 A9.5 9.5 0 1 1 22 6 Z"
                            fill="var(--accent)"
                            opacity="0.85"
                          />
                          <circle cx="26" cy="9" r="1.4" fill="var(--star)" />
                          <circle cx="29" cy="14" r="1" fill="var(--highlight)" />
                        </svg>
                        <p className="font-serif text-xs italic leading-relaxed text-muted">
                          Best read slowly, late at night, with something warm in your hands.
                        </p>
                      </div>
                    </div>

                    {/* Right 8 cols: Framed letterpress poetry sheet */}
                    <div
                      style={{ boxShadow: 'var(--shadow-card)' }}
                      className="relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-2xl border border-accent-border/45 bg-surface/92 p-5 backdrop-blur-sm sm:min-h-[340px] sm:p-9 lg:col-span-8"
                    >
                      {/* Delicate corner bookplate brackets */}
                      <span aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 h-3.5 w-3.5 border-t border-l border-accent/55" />
                      <span aria-hidden="true" className="pointer-events-none absolute top-3.5 right-3.5 h-3.5 w-3.5 border-t border-r border-accent/55" />
                      <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b border-l border-accent/55" />
                      <span aria-hidden="true" className="pointer-events-none absolute right-3.5 bottom-3.5 h-3.5 w-3.5 border-r border-b border-accent/55" />

                      {/* Giant faint editorial quote watermark */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-4 right-5 font-serif text-[7.5rem] leading-none text-accent/[0.08] select-none"
                      >
                        &ldquo;
                      </span>

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activePoem.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          className="relative z-10"
                        >
                          <div className="border-b border-line pb-4">
                            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-star">
                              {activePoem.mood}
                            </p>
                            <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                              {activePoem.title}
                            </h3>
                          </div>

                          <div className="mt-6 space-y-5 border-l-2 border-accent-border/70 pl-4 font-serif text-[15px] italic leading-[1.82] text-ink/90 sm:mt-7 sm:space-y-6 sm:pl-7 sm:text-[18px] sm:leading-[1.9]">
                            {activePoem.stanzas.map((stanza, sIdx) => (
                              <div key={sIdx}>
                                <p>
                                  {stanza.map((line, lIdx) => (
                                    <span key={lIdx} className="block">
                                      {line}
                                    </span>
                                  ))}
                                </p>
                                {sIdx < activePoem.stanzas.length - 1 && (
                                  <span
                                    aria-hidden="true"
                                    className="mt-4 block font-mono text-[10px] not-italic tracking-[0.35em] text-accent/55"
                                  >
                                    ···
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      </AnimatePresence>

                      <div className="relative z-10 mt-8 flex items-center justify-end border-t border-dashed border-line pt-4 font-mono text-[10px] uppercase tracking-[0.1em]">
                        <button
                          type="button"
                          onClick={() => {
                            const next = POEMS[(activePoemIdx + 1) % POEMS.length];
                            setActivePoemId(next.id);
                          }}
                          className="inline-flex items-center gap-1.5 text-accent transition hover:underline underline-offset-4"
                        >
                          <span>Next poem</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 05: MUSIC — Fits cleanly on one screen with particle notes   */}
      {/* ==================================================================== */}
      <section id="music" className="relative flex min-h-[calc(100svh-4.5rem)] flex-col justify-center scroll-mt-20 py-14">
        {/* Ambient Floating Musical Particle Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {FLOATING_MUSIC_SYMBOLS.slice(0, isMobileViewport ? 18 : 44).map((sym, i) => (
            <motion.span
              key={i}
              initial={{ y: 0, x: 0, opacity: 0, rotate: -10 }}
              animate={{
                y: [0, -sym.rise * 0.55, -sym.rise],
                x: [0, sym.drift, sym.drift * 0.35],
                opacity: [0, 0.95, 0.72, 0],
                rotate: [-10, i % 2 === 0 ? 14 : -14, 4],
              }}
              transition={{
                duration: sym.dur,
                delay: sym.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                left: sym.left,
                bottom: sym.bottom,
                fontSize: sym.size,
              }}
              className={`absolute font-serif font-semibold leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)] select-none ${sym.color}`}
            >
              {sym.glyph}
            </motion.span>
          ))}
        </div>

        <div className="container-star relative z-10 w-full">
          <SectionLabel index="05" label="Music & Quiet Hours" />
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Who am I without my music taste
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-muted">
                Songs on heavy rotation — put the headphones on, pick a mood, and hit play. Only one song plays at a time.
              </p>
              <p className="mt-1 max-w-xl text-[11.5px] text-muted/85">
                Sign in to Spotify in your browser for full tracks inside embeds (otherwise Spotify caps previews at 30s).
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-accent">
              <Headphones className="h-3.5 w-3.5" />
              <span>Spotify Shelf</span>
            </span>
          </div>

          {/* Split Layout: Open Peaceful Boy Illustration + Artistic Staggered 4-Track Preview */}
          <div className="mt-6 grid items-center gap-6 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto w-full max-w-[330px] lg:col-span-5 lg:max-w-[350px]"
            >
              <PeacefulMusicBoy />
            </motion.div>

            <div className="lg:col-span-7">
              <div className="grid items-start gap-4 sm:grid-cols-2">
                {PREVIEW_TRACKS.map((track, idx) => {
                  const tilts = [-1.1, 0.9, 0.8, -1.0];
                  const offsets = ['', 'sm:mt-5', 'sm:-mt-1', 'sm:mt-4'];
                  return (
                    <SpotifyTrackCard
                      key={track.id}
                      trackId={track.id}
                      si={track.si}
                      index={idx}
                      isDarkTheme={isDarkTheme}
                      variant="compact"
                      tilt={tilts[idx]}
                      isActive={turntable.activeTrack?.id === track.id}
                      isPlaying={turntable.activeTrack?.id === track.id && turntable.isPlaying}
                      onActivate={turntable.handleActivate}
                      onControllerReady={turntable.handleControllerReady}
                      onPlaybackUpdate={turntable.handlePlaybackUpdate}
                      className={offsets[idx]}
                    />
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-center sm:justify-end">
                <Link
                  to="/music"
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-6 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent-ink shadow-md transition hover:scale-[1.03]"
                >
                  <span>More</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Deep touching closing quote */}
          <motion.blockquote
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-12 max-w-2xl border-t border-line pt-9 text-center sm:mt-16 sm:pt-12"
          >
            <span
              aria-hidden="true"
              className="block font-serif text-3xl leading-none text-accent/55"
            >
              &ldquo;
            </span>
            <p className="mt-2 font-serif text-[16.5px] italic leading-[1.8] text-ink/90 sm:text-[21px] sm:leading-[1.85]">
              In the end, we are just a handful of quiet moments strung together — the skies we paused to look at,
              the songs that held us, the people we loved, and the courage to stay soft in a loud world.
            </p>
            <span
              aria-hidden="true"
              className="mx-auto mt-5 block h-[1.5px] w-12 rounded-full bg-accent/60"
            />
          </motion.blockquote>

          {/* Bottom Return Link */}
          <div className="mt-8 flex justify-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-6 py-2 font-mono text-xs uppercase tracking-[0.08em] text-ink transition hover:border-accent hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to About</span>
            </Link>
          </div>
        </div>
      </section>

      </div>

      {/* ==================================================================== */}
      {/* Interactive Blog Reader Modal (with live reading progress bar)       */}
      {/* ==================================================================== */}
      <AnimatePresence>
        {openPost && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setOpenPost(null);
              lastPostTriggerRef.current?.focus();
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[88svh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-line-strong bg-surface shadow-2xl sm:rounded-[28px]"
            >
              {/* Reading Progress Bar pinned cleanly at outer top edge (never crosses heading) */}
              <div className="h-[3px] w-full shrink-0 overflow-hidden bg-line">
                <div
                  style={{ width: `${Math.max(8, readProgress * 100)}%` }}
                  className="h-full bg-gradient-to-r from-accent to-star transition-[width] duration-150"
                />
              </div>

              <div
                ref={modalRef}
                onScroll={handleModalScroll}
                className="relative flex-1 overflow-y-auto p-6 sm:p-8"
              >
                <button
                  ref={closeModalBtnRef}
                  type="button"
                  onClick={() => {
                    setOpenPost(null);
                    lastPostTriggerRef.current?.focus();
                  }}
                  aria-label="Close article"
                  className="sticky top-0 float-right -mt-1 -mr-1 ml-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-soft text-muted transition hover:border-accent hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em]">
                  <span className="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-accent">
                    {openPost.category}
                  </span>
                  <span className="text-muted">{openPost.readTime}</span>
                  <span className="text-muted">· {openPost.date}</span>
                </div>

                <h3 id="blog-modal-title" className="mt-4 pr-10 font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
                  {openPost.title}
                </h3>

                <div className="mt-6 space-y-4 border-t border-line pt-6 text-sm leading-[1.85] text-muted sm:text-[15px]">
                  {openPost.content.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Popped Separate "Now Playing" Rotating Disc Card */}
      <NowPlayingDiscCard
        track={turntable.activeTrack}
        isPlaying={turntable.isPlaying}
        positionMs={turntable.positionMs}
        durationMs={turntable.durationMs}
        onTogglePlay={turntable.togglePlay}
        onSeek={turntable.seekTo}
        onPrev={turntable.prevTrack}
        onNext={turntable.nextTrack}
        onClose={turntable.close}
      />
    </div>
  );
}
