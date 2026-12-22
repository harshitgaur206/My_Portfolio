import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Users,
} from 'lucide-react';
import { EXPERIENCE, LEADERSHIP, SITE } from '../content/site';
import { PROJECTS, type ProjectCategory } from '../content/projects';
import { SKILL_GROUPS, type SkillItem, type SkillLevel } from '../content/skills';
import { SectionLabel } from '../components/SectionLabel';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

type ViewMode = 'digital' | 'pdf';
type RoleLens = 'All' | 'AI/ML' | 'Web' | 'Hardware';
type SkillFilter = 'All' | SkillLevel;

const LENS_OPTIONS: { id: RoleLens; label: string }[] = [
  { id: 'All', label: 'All Roles' },
  { id: 'AI/ML', label: 'AI / ML' },
  { id: 'Web', label: 'Full-Stack' },
  { id: 'Hardware', label: 'Robotics / HW' },
];

const SKILL_LEVEL_FILTERS: { id: SkillFilter; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'Comfortable', label: 'Comfortable' },
  { id: 'Working', label: 'Working' },
  { id: 'Learning', label: 'Learning' },
];

const LEVEL_DOT: Record<SkillLevel, string> = {
  Comfortable: 'bg-accent',
  Working: 'bg-star',
  Learning: 'bg-muted',
};

const QUICK_SECTIONS = [
  { id: 'resume-experience', label: 'Experience' },
  { id: 'resume-education', label: 'Education' },
  { id: 'resume-skills', label: 'Skills' },
  { id: 'resume-projects', label: 'Projects' },
  { id: 'resume-leadership', label: 'Leadership' },
] as const;

const EDUCATION_ITEMS = [
  {
    id: 'btech',
    period: 'Jul 2025 – Present',
    degree: 'B.Tech, Computer Science & Engineering',
    school: 'ZHCET, Aligarh Muslim University',
    score: '9.19 CGPA',
    highlight: false,
    detail: 'Focus on computer vision, geospatial ML research, full-stack systems, and student robotics.',
    chips: ['Geospatial ML', 'Computer Vision', 'VyomikX & Innoverse'],
  },
  {
    id: 'diploma',
    period: 'Aug 2022 – Jun 2025',
    degree: 'Diploma, Computer Science & Engineering',
    school: 'Aligarh Muslim University',
    score: '9.97 CGPA',
    highlight: true,
    detail: 'Department topper. Built strong fundamentals in C++, DBMS, web development, and embedded hardware.',
    chips: ['Department Topper', 'C++ & DBMS', 'Embedded Hardware'],
  },
  {
    id: 'hs',
    period: 'Jun 2022',
    degree: 'High School (Class X)',
    school: 'Vishwa Bharti Public School',
    score: '96%',
    highlight: false,
    detail: 'Top of batch before taking an early specialized engineering track in computer science.',
    chips: ['Batch Topper', 'Early CS Track'],
  },
] as const;

const EXPERIENCE_TAGS: Record<string, RoleLens[]> = {
  'OptiExacta Labs LLP': ['AI/ML', 'Web'],
  'India Space Lab (ISL)': ['AI/ML', 'Hardware'],
};

const SKILL_GROUP_LENS: Record<string, RoleLens[]> = {
  programming: ['All', 'AI/ML', 'Web', 'Hardware'],
  'ai-data': ['AI/ML'],
  'web-backend': ['Web'],
  'hardware-tools': ['Hardware'],
};

const LEADERSHIP_TAGS: Record<string, string> = {
  'VyomikX, ZHCET (AMU)': '100+ mentored',
  'Innoverse Club, ZHCET (AMU)': 'Community',
  'CodeChef ZHCET (AMU)': 'Web Platform',
  'Aligarh Muslim University': 'Stage & Talks',
};

const SPRING_SOFT = { type: 'spring', stiffness: 360, damping: 30 } as const;

function CountUpMetric({
  value,
  decimals = 0,
  suffix = '',
}: {
  value: number;
  decimals?: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const duration = 900;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/**
 * Interactive 3D-tilt Spotlight Card: cursor-tracked radial glow + gentle perspective tilt
 * on fine pointers (automatically calm on touch devices & reduced-motion users).
 */
function SpotlightCard({
  children,
  className = '',
  delay = 0,
  accent = 'accent',
  id,
  tilt = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  accent?: 'accent' | 'star';
  id?: string;
  tilt?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const springRx = useSpring(rx, { stiffness: 260, damping: 24 });
  const springRy = useSpring(ry, { stiffness: 260, damping: 24 });
  const rotateX = useTransform(springRx, [-0.5, 0.5], [2.4, -2.4]);
  const rotateY = useTransform(springRy, [-0.5, 0.5], [-2.8, 2.8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    el.style.setProperty('--mx', `${px}px`);
    el.style.setProperty('--my', `${py}px`);

    if (tilt && window.matchMedia('(pointer: fine)').matches) {
      rx.set(py / rect.height - 0.5);
      ry.set(px / rect.width - 0.5);
    }
  };

  const handleMouseLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  const glowColor = accent === 'star' ? 'var(--star-soft)' : 'var(--accent-soft)';
  const edgeColor = accent === 'star' ? 'var(--star-border)' : 'var(--accent-border)';

  return (
    <motion.div
      ref={cardRef}
      id={id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        boxShadow: 'var(--shadow-card)',
        transformPerspective: 1100,
        rotateX: tilt ? rotateX : 0,
        rotateY: tilt ? rotateY : 0,
      }}
      className={`group/card relative scroll-mt-36 overflow-hidden rounded-[22px] border border-line bg-surface transition-colors duration-300 hover:border-line-strong sm:rounded-[26px] ${className}`}
    >
      {/* Subtle inner cursor glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        style={{
          background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), ${glowColor}, transparent 68%)`,
        }}
      />
      {/* Gleaming border ring near cursor */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
        style={{
          boxShadow: `inset 0 0 0 1px ${edgeColor}`,
          maskImage:
            'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), black 10%, transparent 72%)',
          WebkitMaskImage:
            'radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), black 10%, transparent 72%)',
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/** Interactive skill group card with live proof preview strip on chip hover */
function InteractiveSkillGroupCard({
  group,
  groupMatch,
  levelFilter,
  delay,
}: {
  group: (typeof SKILL_GROUPS)[number];
  groupMatch: boolean;
  levelFilter: SkillFilter;
  delay: number;
}) {
  const [hoveredSkill, setHoveredSkill] = useState<SkillItem | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.32, delay }}
      whileHover={groupMatch ? { y: -4 } : undefined}
      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 transition-all duration-300 sm:p-4.5 ${
        groupMatch
          ? 'border-line bg-surface-soft/70 hover:border-accent-border hover:bg-surface-soft'
          : 'border-line bg-surface-soft/25 opacity-35'
      }`}
    >
      <div>
        <div className="mb-3.5 flex items-baseline justify-between gap-2 border-b border-line pb-2.5">
          <h3 className="font-display text-sm font-bold text-ink">{group.title}</h3>
          <span className="font-mono text-xs font-semibold text-accent/80">{group.index}</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {group.items.map((skill) => {
            const levelMatch = levelFilter === 'All' || skill.level === levelFilter;
            return (
              <motion.div
                key={skill.name}
                whileHover={levelMatch ? { y: -2, scale: 1.05 } : undefined}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                onMouseEnter={() => setHoveredSkill(skill)}
                onFocus={() => setHoveredSkill(skill)}
                onMouseLeave={() => setHoveredSkill(null)}
                onBlur={() => setHoveredSkill(null)}
                className={`transition-opacity duration-200 ${levelMatch ? 'opacity-100' : 'opacity-25'}`}
              >
                <Link
                  to={skill.proofTo}
                  title={`Proof: ${skill.proofLabel}`}
                  className="group/chip inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11.5px] text-ink transition hover:border-accent-border hover:text-accent sm:py-1"
                >
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${LEVEL_DOT[skill.level]}`} />
                  <span>{skill.name}</span>
                  <ArrowUpRight className="-ml-0.5 h-3 w-0 overflow-hidden opacity-0 transition-all duration-200 group-hover/chip:w-3 group-hover/chip:opacity-100" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Live proof preview footer updating smoothly when hovering any skill chip */}
      <div className="mt-4 min-h-[22px] border-t border-line pt-2.5 font-mono text-[9.5px] uppercase tracking-[0.07em]">
        <AnimatePresence mode="wait" initial={false}>
          {hoveredSkill ? (
            <motion.p
              key={hoveredSkill.name}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
              className="flex items-center justify-between gap-2 text-accent"
            >
              <span className="truncate">Proof: {hoveredSkill.proofLabel}</span>
              <span className="shrink-0 text-muted">{hoveredSkill.level}</span>
            </motion.p>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-muted/80"
            >
              Hover or tap skill → open proof
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function ResumePage() {
  useDocumentTitle(
    'Resume — Harshit Gaur',
    'Interactive digital resume and downloadable one-page PDF for Harshit Gaur.'
  );

  const [viewMode, setViewMode] = useState<ViewMode>('digital');
  const [lens, setLens] = useState<RoleLens>('All');
  const [skillFilter, setSkillFilter] = useState<SkillFilter>('All');
  const [expandedExp, setExpandedExp] = useState<Record<string, boolean>>({
    'OptiExacta Labs LLP': true,
    'India Space Lab (ISL)': true,
  });
  const [activeEduId, setActiveEduId] = useState<string>('diploma');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 34,
    restDelta: 0.001,
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const toggleExp = (org: string) => {
    setExpandedExp((prev) => ({ ...prev, [org]: !prev[org] }));
  };

  const allExpOpen = EXPERIENCE.every((item) => !!expandedExp[item.org]);
  const toggleAllExp = () => {
    const next = !allExpOpen;
    const updated: Record<string, boolean> = {};
    for (const item of EXPERIENCE) updated[item.org] = next;
    setExpandedExp(updated);
  };

  const highlightedProjects = useMemo(() => {
    const ordered = [...PROJECTS].sort((a, b) => a.order - b.order);
    if (lens === 'All') return ordered;
    return ordered.sort((a, b) => {
      const aMatch = a.categories.includes(lens as ProjectCategory) ? 0 : 1;
      const bMatch = b.categories.includes(lens as ProjectCategory) ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return a.order - b.order;
    });
  }, [lens]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="relative bg-bg pt-22 pb-20 sm:pt-24 sm:pb-24 md:pt-32">
      {/* Scroll-linked top reading progress bar (positioned cleanly below fixed navbar) */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="fixed inset-x-0 top-16 z-40 h-[2.5px] origin-left bg-gradient-to-r from-accent via-highlight to-star md:top-[76px]"
      />

      {/* Subtle architectural dot grid faded behind the masthead */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-[0.42]"
        style={{
          backgroundImage: 'radial-gradient(rgba(var(--particle-rgb), 0.22) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
          maskImage: 'linear-gradient(to bottom, black 20%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 20%, transparent 100%)',
        }}
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* ================================================================
            EDITORIAL HERO MASTHEAD (Asymmetric 8/4 split)
           ================================================================ */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-5 pb-7 sm:gap-6 sm:pb-8 lg:grid-cols-12 lg:items-stretch"
        >
          {/* Left Masthead Card */}
          <SpotlightCard className="flex flex-col justify-between p-5 sm:p-9 lg:col-span-8" tilt={false}>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full blur-3xl"
              style={{ background: 'var(--accent-soft)' }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-12 h-60 w-60 rounded-full blur-3xl"
              style={{ background: 'var(--star-soft)' }}
            />

            <div className="relative z-10 flex h-full flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <SectionLabel index="01" label="Curriculum Vitae" />
                  <motion.span
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: 0.15 }}
                    className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-accent sm:px-3.5 sm:text-[10px]"
                  >
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-65" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                    </span>
                    <span>Open for SWE &amp; AI Internships</span>
                  </motion.span>
                </div>

                <motion.h1
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-2 font-display text-[2.35rem] font-bold leading-[1.03] tracking-tight text-ink sm:text-6xl"
                >
                  {SITE.name}
                  <span className="text-accent">.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.14 }}
                  className="mt-3 max-w-2xl font-display text-base font-medium text-accent sm:text-xl"
                >
                  {SITE.positioning}
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.18 }}
                  className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]"
                >
                  {SITE.subline}
                </motion.p>

                <div className="mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {SITE.openTo.map((role, idx) => (
                    <motion.span
                      key={role}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.22 + idx * 0.05 }}
                      whileHover={{ y: -2 }}
                      className="cursor-default rounded-full border border-line-strong bg-surface-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-ink transition-colors hover:border-accent-border hover:text-accent sm:text-[10.5px]"
                    >
                      {role}
                    </motion.span>
                  ))}
                </div>
              </div>

              {/* Mobile-friendly Action Dock */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-line pt-5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:pt-6">
                <motion.a
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  href={SITE.resumePath}
                  download={SITE.resumeFileName}
                  className="group/btn col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:col-span-1"
                  style={{ boxShadow: 'var(--shadow-accent)' }}
                >
                  <Download className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-y-0.5" />
                  <span>Download PDF</span>
                  <span className="ml-0.5 rounded-full bg-accent-ink/15 px-2 py-0.5 font-mono text-[9.5px] uppercase">
                    1-Page
                  </span>
                </motion.a>

                <motion.a
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  href={SITE.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-accent-border bg-surface-soft px-4 py-2.5 text-xs font-medium text-accent transition-colors hover:bg-accent-soft sm:text-sm"
                >
                  <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>Open PDF</span>
                </motion.a>

                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-2.5 text-xs font-medium text-ink transition-colors hover:border-star hover:text-star sm:text-sm"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copiedEmail ? (
                      <motion.span
                        key="copied"
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.7 }}
                        className="inline-flex items-center gap-1.5 text-accent"
                      >
                        <Check className="h-4 w-4" />
                        <span>Copied</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy"
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.7 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <Copy className="h-3.5 w-3.5 text-muted" />
                        <span>Copy email</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>
          </SpotlightCard>

          {/* Right Quick-Scan Credential + Interactive KPI Card */}
          <SpotlightCard className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-4" delay={0.1} accent="star">
            <div className="flex h-full flex-col justify-between gap-5">
              <div className="flex items-center gap-3.5">
                <motion.div
                  whileHover={{ rotate: 8, scale: 1.08 }}
                  transition={SPRING_SOFT}
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-accent-border bg-accent-soft font-display text-lg font-bold text-accent"
                >
                  {SITE.monogram}
                </motion.div>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-star">Snapshot</p>
                  <p className="truncate font-display text-base font-bold text-ink">{SITE.location}</p>
                  <p className="inline-flex items-center gap-1 text-xs text-muted">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{SITE.homeRegion}</span>
                  </p>
                </div>
              </div>

              {/* 3 Interactive Jumpable KPI Tiles */}
              <div className="grid grid-cols-3 gap-2 border-y border-line py-4 sm:gap-2.5">
                {[
                  { label: 'Diploma', value: 9.97, decimals: 2, suffix: '', sub: 'CGPA', target: 'resume-education' },
                  { label: 'B.Tech', value: 9.19, decimals: 2, suffix: '', sub: 'CGPA', target: 'resume-education' },
                  { label: 'Mentored', value: 100, decimals: 0, suffix: '+', sub: 'Students', target: 'resume-leadership' },
                ].map((stat) => (
                  <motion.button
                    key={stat.label}
                    type="button"
                    whileHover={{ y: -3, scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => scrollToSection(stat.target)}
                    title={`Jump to ${stat.label}`}
                    className="group/kpi rounded-2xl border border-line bg-surface-soft/80 px-1.5 py-3 text-center transition-colors hover:border-accent-border hover:bg-surface-soft sm:px-2"
                  >
                    <p className="font-display text-lg font-bold tracking-tight text-ink sm:text-[22px]">
                      <CountUpMetric value={stat.value} decimals={stat.decimals} suffix={stat.suffix} />
                    </p>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-accent sm:text-[9.5px]">
                      {stat.label}
                    </p>
                    <p className="text-[9.5px] text-muted sm:text-[10px]">{stat.sub}</p>
                  </motion.button>
                ))}
              </div>

              <div className="space-y-2 text-xs">
                <a
                  href={`mailto:${SITE.email}`}
                  className="flex min-w-0 items-center gap-2.5 rounded-xl border border-transparent px-2 py-2 text-ink transition-colors hover:border-line hover:bg-surface-soft hover:text-accent"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="truncate">{SITE.email}</span>
                </a>
                <a
                  href={`tel:${SITE.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 rounded-xl border border-transparent px-2 py-2 text-ink transition-colors hover:border-line hover:bg-surface-soft hover:text-accent"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-star" />
                  <span>{SITE.phone}</span>
                </a>

                <div className="grid grid-cols-2 gap-2 pt-1.5">
                  <motion.a
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    href={SITE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-soft font-mono text-[10.5px] uppercase tracking-[0.05em] text-ink transition hover:border-accent-border hover:text-accent"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </motion.a>
                  <motion.a
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    href={SITE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-soft font-mono text-[10.5px] uppercase tracking-[0.05em] text-ink transition hover:border-star-border hover:text-star"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </motion.a>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* ================================================================
            STICKY INTERACTIVE COMMAND RIBBON (sleek horizontal scroll on mobile)
           ================================================================ */}
        <div
          className="sticky top-[66px] z-30 mb-6 flex flex-col gap-2 rounded-[20px] border border-line-strong bg-surface/90 p-2 backdrop-blur-xl sm:mb-8 sm:flex-row sm:items-center sm:justify-between sm:rounded-full sm:px-3 md:top-[78px]"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex w-fit items-center rounded-full border border-line bg-surface-soft p-1">
              {([
                { id: 'digital', label: 'Interactive CV', icon: Layers },
                { id: 'pdf', label: 'PDF Sheet', icon: FileText },
              ] as const).map(({ id, label, icon: Icon }) => {
                const active = viewMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setViewMode(id)}
                    className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors sm:px-3.5 sm:text-xs ${
                      active ? 'text-accent-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="resume-view-pill"
                        transition={SPRING_SOFT}
                        className="absolute inset-0 rounded-full bg-accent"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10 whitespace-nowrap">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {viewMode === 'digital' && (
            <>
              <div className="hidden items-center gap-1 xl:flex">
                {QUICK_SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => scrollToSection(s.id)}
                    className="rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted transition-colors hover:bg-surface-soft hover:text-ink"
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
                <span className="mr-0.5 inline-flex shrink-0 items-center gap-1 pl-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  <Sparkles className="h-3 w-3 text-accent" />
                  <span>Lens</span>
                </span>
                {LENS_OPTIONS.map((opt) => {
                  const active = lens === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLens(opt.id)}
                      className={`relative shrink-0 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors sm:py-1 ${
                        active ? 'text-accent' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="resume-lens-pill"
                          transition={SPRING_SOFT}
                          className="absolute inset-0 rounded-full border border-accent-border bg-accent-soft"
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <AnimatePresence mode="wait">
          {viewMode === 'pdf' ? (
            <motion.div
              key="pdf-view"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
            >
              <div
                className="hidden overflow-hidden rounded-[26px] border border-line-strong bg-surface md:block"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-center justify-between border-b border-line bg-surface-soft px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-mono text-xs font-medium text-ink">{SITE.resumeFileName}</p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                        Formatted One-Page Resume
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={SITE.resumePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 font-mono text-[10.5px] text-ink transition hover:border-accent-border hover:text-accent"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>New Tab</span>
                    </a>
                    <a
                      href={SITE.resumePath}
                      download={SITE.resumeFileName}
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 font-mono text-[10.5px] font-semibold text-accent-ink transition hover:bg-accent-hover"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
                <object
                  data={`${SITE.resumePath}#view=FitH`}
                  type="application/pdf"
                  aria-label="Harshit Gaur Resume PDF Viewer"
                  className="h-[880px] w-full"
                >
                  <iframe
                    src={`${SITE.resumePath}#view=FitH`}
                    title="Harshit Gaur Resume PDF"
                    className="h-[880px] w-full"
                  />
                </object>
              </div>
              <p className="mt-3 hidden font-mono text-[11px] text-muted md:block">
                Tip: inside Chrome/Edge&apos;s built-in PDF viewer, use Ctrl+Click or middle-click on links inside the
                resume (or use Interactive CV view) to keep this tab intact.
              </p>

              <div
                className="rounded-[22px] border border-line-strong bg-surface p-5 md:hidden"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent-border bg-accent-soft text-accent">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">{SITE.name}</h2>
                    <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                      One-Page PDF · AMU CSE
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted">
                  Tap <strong className="text-ink">Download PDF</strong> or <strong className="text-ink">Open PDF</strong>{' '}
                  above for the formatted document, or switch back to{' '}
                  <strong className="text-ink">Interactive CV</strong>.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="digital-view"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28 }}
              className="space-y-5 sm:space-y-6"
            >
              {/* EXPERIENCE & EDUCATION (Interactive Timelines) */}
              <div className="grid items-start gap-5 sm:gap-6 lg:grid-cols-12">
                <SpotlightCard id="resume-experience" className="p-5 sm:p-8 lg:col-span-7" delay={0.04}>
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-accent-border bg-accent-soft text-accent">
                        <Briefcase className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <h2 className="font-display text-lg font-bold leading-tight text-ink sm:text-xl">Experience</h2>
                        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                          Tap any role to expand
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={toggleAllExp}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-soft px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted transition hover:border-accent-border hover:text-accent"
                    >
                      {allExpOpen ? (
                        <>
                          <ChevronsDownUp className="h-3.5 w-3.5" />
                          <span>Collapse</span>
                        </>
                      ) : (
                        <>
                          <ChevronsUpDown className="h-3.5 w-3.5" />
                          <span>Expand</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="relative space-y-4 pl-5 sm:pl-6">
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute top-5 bottom-5 left-[6px] w-[1.5px] origin-top rounded-full bg-gradient-to-b from-accent via-star to-line sm:left-[7px]"
                    />

                    {EXPERIENCE.map((item, idx) => {
                      const tags = EXPERIENCE_TAGS[item.org] ?? [];
                      const isMatch = lens === 'All' || tags.includes(lens);
                      const isOpen = !!expandedExp[item.org];

                      return (
                        <motion.div
                          key={item.org}
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.38, delay: idx * 0.08 }}
                          className={`relative transition-opacity duration-300 ${isMatch ? 'opacity-100' : 'opacity-40'}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute top-6 -left-[19.5px] h-3 w-3 rounded-full border-2 border-surface transition-transform duration-300 sm:-left-[22.5px] sm:h-3.5 sm:w-3.5 ${
                              isOpen ? 'scale-110 bg-accent' : 'bg-star'
                            }`}
                          />

                          <motion.div
                            whileHover={isMatch ? { x: 3 } : undefined}
                            className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                              isMatch
                                ? 'border-line-strong bg-surface-soft/75 hover:border-accent-border'
                                : 'border-line bg-surface-soft/30'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleExp(item.org)}
                              className="flex w-full items-start justify-between gap-3 p-4 text-left sm:gap-4 sm:p-5"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                  <h3 className="font-display text-[15px] font-bold text-ink sm:text-[17px]">
                                    {item.role}
                                  </h3>
                                  {tags.map((t) => (
                                    <span
                                      key={t}
                                      className="rounded-full border border-accent-border/70 bg-accent-soft px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-accent sm:text-[9.5px]"
                                    >
                                      {t === 'Web' ? 'Full-Stack' : t}
                                    </span>
                                  ))}
                                </div>
                                <p className="mt-1 text-xs text-muted sm:text-[13px]">
                                  <span className="font-semibold text-ink">{item.org}</span> · {item.location}
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center gap-2">
                                <span className="hidden rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[10px] text-muted sm:inline">
                                  {item.period}
                                </span>
                                <ChevronDown
                                  className={`h-4 w-4 text-muted transition-transform duration-200 ${
                                    isOpen ? 'rotate-180 text-accent' : ''
                                  }`}
                                />
                              </div>
                            </button>

                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                                  className="overflow-hidden"
                                >
                                  <ul className="space-y-2.5 border-t border-line px-4 pt-3.5 pb-4 text-xs leading-relaxed text-muted sm:px-5 sm:pt-4 sm:pb-5 sm:text-[13.5px]">
                                    <li className="font-mono text-[10px] uppercase text-accent sm:hidden">
                                      {item.period}
                                    </li>
                                    {item.bullets.map((b, i) => (
                                      <motion.li
                                        key={i}
                                        initial={{ opacity: 0, x: -6 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.22, delay: i * 0.05 }}
                                        className="flex items-start gap-2.5"
                                      >
                                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                                        <span>{b}</span>
                                      </motion.li>
                                    ))}
                                  </ul>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        </motion.div>
                      );
                    })}
                  </div>
                </SpotlightCard>

                {/* Interactive Expandable Education Cards */}
                <SpotlightCard id="resume-education" className="p-5 sm:p-8 lg:col-span-5" delay={0.08} accent="star">
                  <div className="mb-5 flex items-center gap-3 sm:mb-6">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-star-border bg-star-soft text-star">
                      <GraduationCap className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-bold leading-tight text-ink sm:text-xl">Education</h2>
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        Tap a milestone for focus areas
                      </p>
                    </div>
                  </div>

                  <div className="relative space-y-4 pl-5 sm:pl-6">
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute top-3 bottom-3 left-[6px] w-[1.5px] origin-top rounded-full bg-gradient-to-b from-star via-accent to-line sm:left-[7px]"
                    />

                    {EDUCATION_ITEMS.map((edu, idx) => {
                      const open = activeEduId === edu.id;
                      return (
                        <motion.div
                          key={edu.id}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.34, delay: idx * 0.08 }}
                          className="relative"
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute top-5 -left-[19.5px] h-3 w-3 rounded-full border-2 border-surface transition-transform duration-200 sm:-left-[22.5px] sm:h-3.5 sm:w-3.5 ${
                              edu.highlight ? 'bg-highlight' : open ? 'scale-110 bg-accent' : 'bg-star'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setActiveEduId(open ? '' : edu.id)}
                            className={`w-full rounded-2xl border p-4 text-left transition-all ${
                              open
                                ? 'border-star-border bg-surface-soft'
                                : 'border-line bg-surface-soft/55 hover:border-line-strong hover:bg-surface-soft'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <h3 className="min-w-0 flex-1 font-display text-sm font-bold leading-snug text-ink sm:text-[15px]">
                                {edu.degree}
                              </h3>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <span
                                  className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-semibold sm:px-2.5 sm:text-[10px] ${
                                    edu.highlight
                                      ? 'border-highlight/60 bg-highlight/15 text-ink'
                                      : 'border-accent-border bg-accent-soft text-accent'
                                  }`}
                                >
                                  {edu.score}
                                </span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 text-muted transition-transform duration-200 ${
                                    open ? 'rotate-180 text-star' : ''
                                  }`}
                                />
                              </div>
                            </div>
                            <p className="mt-1 text-xs text-muted">
                              {edu.school} · <span className="font-mono text-[10.5px]">{edu.period}</span>
                            </p>

                            <AnimatePresence initial={false}>
                              {open && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.22 }}
                                  className="overflow-hidden"
                                >
                                  <p className="mt-2.5 border-t border-line pt-2.5 text-xs leading-relaxed text-muted">
                                    {edu.detail}
                                  </p>
                                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                                    {edu.chips.map((c) => (
                                      <span
                                        key={c}
                                        className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[9.5px] text-ink"
                                      >
                                        {c}
                                      </span>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                </SpotlightCard>
              </div>

              {/* INTERACTIVE PROOF-LINKED SKILLS BENTO */}
              <SpotlightCard id="resume-skills" className="p-5 sm:p-8" delay={0.04}>
                <div className="mb-5 flex flex-col gap-4 sm:mb-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-accent-border bg-accent-soft text-accent">
                      <Award className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-bold leading-tight text-ink sm:text-xl">
                        Proof-Linked Skills
                      </h2>
                      <p className="text-xs text-muted">Filter by comfort level or hover any skill to preview its proof</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full border border-line bg-surface-soft p-1">
                      {SKILL_LEVEL_FILTERS.map((f) => {
                        const active = skillFilter === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setSkillFilter(f.id)}
                            className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.06em] transition-colors ${
                              active ? 'text-accent-ink' : 'text-muted hover:text-ink'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="resume-skill-level-pill"
                                transition={SPRING_SOFT}
                                className="absolute inset-0 rounded-full bg-accent"
                              />
                            )}
                            {f.id !== 'All' && !active && (
                              <span className={`relative z-10 h-1.5 w-1.5 rounded-full ${LEVEL_DOT[f.id]}`} />
                            )}
                            <span className="relative z-10">{f.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                  {SKILL_GROUPS.map((group, gIdx) => {
                    const groupMatch =
                      lens === 'All' || (SKILL_GROUP_LENS[group.id]?.includes(lens) ?? false);
                    return (
                      <InteractiveSkillGroupCard
                        key={group.id}
                        group={group}
                        groupMatch={groupMatch}
                        levelFilter={skillFilter}
                        delay={gIdx * 0.06}
                      />
                    );
                  })}
                </div>
              </SpotlightCard>

              {/* SELECTED PROJECTS */}
              <SpotlightCard id="resume-projects" className="p-5 sm:p-8" delay={0.04} accent="star">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-star-border bg-star-soft text-star">
                      <Code2 className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-bold leading-tight text-ink sm:text-xl">
                        Selected Projects
                      </h2>
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        {lens === 'All' ? 'Reorders live with the role lens above' : `Prioritized for ${lens}`}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/projects"
                    className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-accent hover:underline"
                  >
                    <span>All projects</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {highlightedProjects.slice(0, 6).map((proj, pIdx) => {
                    const isMatch = lens === 'All' || proj.categories.includes(lens as ProjectCategory);
                    return (
                      <motion.div
                        key={proj.slug}
                        layout
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: isMatch ? 1 : 0.4, y: 0 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.3,
                          delay: pIdx * 0.04,
                          layout: { type: 'spring', stiffness: 320, damping: 28 },
                        }}
                        whileHover={{ y: -5 }}
                      >
                        <Link
                          to={`/projects/${proj.slug}`}
                          className={`group/proj relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-4 transition-all duration-300 sm:p-5 ${
                            isMatch
                              ? 'border-line bg-surface-soft/75 hover:border-accent-border hover:bg-surface-soft'
                              : 'border-line bg-surface-soft/25 opacity-40 hover:opacity-85'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-display text-[15px] font-bold text-ink transition-colors group-hover/proj:text-accent sm:text-base">
                                {proj.shortTitle}
                              </h3>
                              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition-all duration-200 group-hover/proj:border-accent-border group-hover/proj:bg-accent-soft group-hover/proj:text-accent">
                                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/proj:translate-x-0.5 group-hover/proj:-translate-y-0.5" />
                              </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-muted sm:text-[13px]">{proj.summary}</p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
                            {proj.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[9.5px] text-muted transition-colors group-hover/proj:border-accent-border/50 group-hover/proj:text-ink"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[2.5px] origin-left scale-x-0 bg-gradient-to-r from-accent via-highlight to-star transition-transform duration-300 group-hover/proj:scale-x-100"
                          />
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </SpotlightCard>

              {/* LEADERSHIP & COMMUNITY */}
              <SpotlightCard id="resume-leadership" className="p-5 sm:p-8" delay={0.04}>
                <div className="mb-5 flex items-center gap-3 sm:mb-6">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-star-border bg-star-soft text-star">
                    <Users className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold leading-tight text-ink sm:text-xl">
                      Leadership &amp; Community
                    </h2>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                      Campus Organizations &amp; Outreach
                    </p>
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {LEADERSHIP.map((lead, lIdx) => {
                    const externalUrl = lead.org.includes('VyomikX')
                      ? SITE.vyomikx
                      : lead.org.includes('Innoverse')
                      ? SITE.innoverse
                      : undefined;
                    const badge = LEADERSHIP_TAGS[lead.org];

                    return (
                      <motion.div
                        key={lead.org}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: lIdx * 0.06 }}
                        whileHover={{ y: -4, scale: 1.01 }}
                        className="group/lead relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface-soft/65 p-4 transition-colors hover:border-accent-border hover:bg-surface-soft sm:p-4.5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-mono text-[9.5px] uppercase tracking-[0.09em] text-accent">
                                {lead.role}
                              </p>
                              <h3 className="mt-1 font-display text-sm font-bold text-ink">{lead.org}</h3>
                            </div>
                            {externalUrl && (
                              <motion.a
                                whileHover={{ scale: 1.12, rotate: 6 }}
                                whileTap={{ scale: 0.94 }}
                                href={externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${lead.org} website`}
                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition hover:border-accent-border hover:text-accent"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </motion.a>
                            )}
                          </div>
                          <p className="mt-2.5 text-xs leading-relaxed text-muted">{lead.summary}</p>
                        </div>

                        {badge && (
                          <div className="mt-3.5 border-t border-line pt-2.5">
                            <span className="inline-flex rounded-full border border-star-border bg-star-soft px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.07em] text-star">
                              {badge}
                            </span>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </SpotlightCard>

              {/* RECRUITER CLOSING CTA */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-[24px] border border-accent-border/70 bg-surface p-6 sm:rounded-[28px] sm:p-9"
                style={{ boxShadow: 'var(--shadow-card)' }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full blur-3xl"
                  style={{ background: 'var(--accent-soft)' }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full blur-3xl"
                  style={{ background: 'var(--star-soft)' }}
                />

                <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center md:gap-6">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
                      Let&apos;s build together
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                      Want the one-page summary or a quick chat?
                    </h2>
                    <p className="mt-2 max-w-xl text-sm text-muted">
                      {SITE.replyTime} Grab the PDF or reach out directly about internships, research, or product builds.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                    <motion.a
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      href={SITE.resumePath}
                      download={SITE.resumeFileName}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition hover:bg-accent-hover"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download PDF</span>
                    </motion.a>
                    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                      <Link
                        to="/contact"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface-soft px-5 py-2.5 text-sm font-medium text-ink transition hover:border-star hover:text-star sm:w-auto"
                      >
                        <span>Contact me</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
