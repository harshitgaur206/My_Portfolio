import { FormEvent, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Terminal, X } from 'lucide-react';
import { SITE } from '../content/site';
import { NOW_DATA } from '../content/now';
import { PROJECTS } from '../content/projects';
import { useTheme } from '../context/ThemeContext';

interface Line {
  id: number;
  kind: 'cmd' | 'out';
  text: string;
}

interface CommandTerminalProps {
  open: boolean;
  onClose: () => void;
}

const VALID_ROUTES = [
  '/',
  '/about',
  '/life',
  '/music',
  '/projects',
  '/resume',
  '/contact',
];

export function CommandTerminal({ open, onClose }: CommandTerminalProps) {
  const navigate = useNavigate();
  const { theme, setTheme, toggleTheme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<Line[]>([
    {
      id: 0,
      kind: 'out',
      text: 'HG Constellation Shell — type "help" for commands, "theme" to switch bright/dark, or "exit" to close.',
    },
  ]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const append = (cmd: string, out: string) => {
    setLines((prev) => [
      ...prev,
      { id: prev.length + 1, kind: 'cmd', text: `> ${cmd}` },
      { id: prev.length + 2, kind: 'out', text: out },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;
    setInput('');

    const parts = raw.split(/\s+/);
    const verb = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    if (verb === 'exit' || verb === 'quit') {
      onClose();
      return;
    }
    if (verb === 'clear') {
      setLines([]);
      return;
    }
    if (verb === 'theme') {
      if (arg === 'light' || arg === 'bright') {
        setTheme('light');
        append(raw, 'Switched to bright mode (warm off-white, espresso brown & burnt orange).');
      } else if (arg === 'dark') {
        setTheme('dark');
        append(raw, 'Switched to dark mode (deep forest teal, aqua-cream & terracotta).');
      } else {
        toggleTheme();
        append(raw, `Toggled theme -> ${theme === 'dark' ? 'light (bright)' : 'dark'}.`);
      }
      return;
    }
    if (verb === 'help') {
      append(
        raw,
        [
          'whoami          — short intro',
          'status          — current focus & availability',
          'theme [mode]    — switch dark / bright mode',
          'projects        — list all star nodes',
          'goto <page>     — navigate (home, about, life, music, projects, resume, contact)',
          'resume          — jump to resume viewer',
          'contact         — jump to contact info',
          'clear / exit    — clear buffer or close shell',
        ].join('\n')
      );
      return;
    }
    if (verb === 'whoami') {
      append(raw, `${SITE.name} · B.Tech CSE (2nd Year) @ ZHCET, AMU · ${SITE.positioning}`);
      return;
    }
    if (verb === 'status') {
      append(raw, `STATUS: ${NOW_DATA.status} | NOW: ${NOW_DATA.nowShort} | UPDATED: ${NOW_DATA.updated}`);
      return;
    }
    if (verb === 'projects') {
      const list = PROJECTS.map((p) => `• ${p.shortTitle} [${p.status}] -> /projects/${p.slug}`).join('\n');
      append(raw, list);
      return;
    }
    if (verb === 'resume') {
      append(raw, 'Navigating to /resume ...');
      navigate('/resume');
      onClose();
      return;
    }
    if (verb === 'contact') {
      append(raw, `Email: ${SITE.email}\nGitHub: ${SITE.github}\nLinkedIn: ${SITE.linkedin}`);
      return;
    }
    if (verb === 'goto') {
      const target = arg === 'home' ? '/' : arg.startsWith('/') ? arg : `/${arg}`;
      if (VALID_ROUTES.includes(target) || PROJECTS.some((p) => `/projects/${p.slug}` === target)) {
        append(raw, `Navigating to ${target} ...`);
        navigate(target);
        onClose();
      } else {
        append(raw, `Unknown route "${arg}". Try: home, about, life, music, projects, resume, contact`);
      }
      return;
    }

    append(raw, `Command not found: "${verb}". Type "help".`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Constellation quick terminal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ backgroundColor: 'var(--overlay)' }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            style={{ boxShadow: 'var(--shadow-card)' }}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-accent-border bg-surface"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-ink">
                <Terminal className="h-3.5 w-3.5 text-accent" />
                <span>constellation://shell</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close terminal"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-soft hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              role="log"
              aria-live="polite"
              className="max-h-72 space-y-2.5 overflow-y-auto px-4 py-4 font-mono text-xs leading-relaxed"
            >
              {lines.map((line) => (
                <pre
                  key={line.id}
                  className={`whitespace-pre-wrap break-words font-mono ${
                    line.kind === 'cmd' ? 'text-star' : 'text-ink'
                  }`}
                >
                  {line.text}
                </pre>
              ))}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-line bg-surface-soft px-4 py-3">
              <span aria-hidden="true" className="font-mono text-xs text-accent">
                $
              </span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder='type "help", "theme light", or "goto projects"'
                aria-label="Terminal command input"
                autoComplete="off"
                spellCheck={false}
                className="w-full bg-transparent font-mono text-xs text-ink placeholder:text-muted/75 focus:outline-none"
              />
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
