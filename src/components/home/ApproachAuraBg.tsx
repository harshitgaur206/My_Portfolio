const BUBBLES = [
  { left: '4%', bottom: '8%', size: 54, dur: 16, delay: 0, tone: 'accent' as const },
  { left: '11%', bottom: '-6%', size: 22, dur: 12, delay: 2.1, tone: 'star' as const },
  { left: '18%', bottom: '32%', size: 38, dur: 18, delay: 4.0, tone: 'highlight' as const },
  { left: '24%', bottom: '-8%', size: 16, dur: 11, delay: 1.4, tone: 'accent' as const },
  { left: '31%', bottom: '18%', size: 64, dur: 21, delay: 3.2, tone: 'star' as const },
  { left: '39%', bottom: '-4%', size: 28, dur: 14, delay: 0.7, tone: 'accent' as const },
  { left: '47%', bottom: '44%', size: 18, dur: 13, delay: 5.1, tone: 'highlight' as const },
  { left: '54%', bottom: '-10%', size: 46, dur: 19, delay: 2.6, tone: 'star' as const },
  { left: '62%', bottom: '24%', size: 26, dur: 15, delay: 1.8, tone: 'accent' as const },
  { left: '69%', bottom: '-5%', size: 58, dur: 20, delay: 4.4, tone: 'highlight' as const },
  { left: '77%', bottom: '38%', size: 20, dur: 12, delay: 0.3, tone: 'star' as const },
  { left: '84%', bottom: '10%', size: 44, dur: 17, delay: 3.5, tone: 'accent' as const },
  { left: '91%', bottom: '28%', size: 32, dur: 15, delay: 1.1, tone: 'star' as const },
  { left: '95%', bottom: '-6%', size: 22, dur: 13, delay: 5.6, tone: 'accent' as const },
] as const;

const TONE_CLASSES = {
  accent: 'border-accent/35 bg-accent/14',
  star: 'border-star/35 bg-star/14',
  highlight: 'border-highlight/45 bg-highlight/18',
} as const;

/**
 * Clearly visible, calm animated ambient backdrop for #principles ("How I like to work").
 * Combines luminous drifting aurora pools + sweeping silk light ribbon +
 * translucent glass-rimmed rising bubbles with specular highlights.
 * Pure GPU CSS transforms and prefers-reduced-motion safe.
 */
export function ApproachAuraBg() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Three rich softly drifting ambient aurora orbs */}
      <span
        className="aura-orb-a absolute -top-24 -left-16 h-[320px] w-[320px] rounded-full blur-[56px] sm:h-[460px] sm:w-[460px]"
        style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 66%)', opacity: 0.30 }}
      />
      <span
        className="aura-orb-b absolute top-[22%] -right-20 h-[300px] w-[300px] rounded-full blur-[60px] sm:h-[440px] sm:w-[440px]"
        style={{ background: 'radial-gradient(circle, var(--star) 0%, transparent 66%)', opacity: 0.32 }}
      />
      <span
        className="aura-orb-c absolute -bottom-24 left-[28%] h-[280px] w-[280px] rounded-full blur-[64px] sm:h-[420px] sm:w-[420px]"
        style={{ background: 'radial-gradient(circle, var(--highlight) 0%, transparent 68%)', opacity: 0.28 }}
      />

      {/* Sweeping diagonal translucent silk light ribbon */}
      <span
        className="aura-silk-sweep absolute inset-y-[-20%] -left-[35%] w-[52%] -skew-x-12"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--accent-soft) 45%, var(--star-soft) 60%, transparent 100%)',
        }}
      />

      {/* Clearly visible translucent glass bubbles gently rising & swaying */}
      <div className="aura-bubble-layer absolute inset-0">
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className={`aura-bubble absolute rounded-full border backdrop-blur-[1px] ${TONE_CLASSES[b.tone]}`}
          style={{
            left: b.left,
            bottom: b.bottom,
            width: b.size,
            height: b.size,
            animationDuration: `${b.dur}s`,
            animationDelay: `-${b.delay}s`,
            boxShadow: 'inset 0 1px 10px rgba(255, 255, 255, 0.24)',
          }}
        >
          {/* Specular glass reflection dot */}
          <span
            className="absolute top-[18%] left-[20%] rounded-full bg-white/55"
            style={{
              width: Math.max(3, Math.round(b.size * 0.2)),
              height: Math.max(3, Math.round(b.size * 0.14)),
              transform: 'rotate(-28deg)',
            }}
          />
        </span>
      ))}
      </div>

      {/* Subtle top & bottom fade veil keeping border hairlines calm */}
      <span
        className="absolute inset-x-0 top-0 h-10"
        style={{ background: 'linear-gradient(to bottom, var(--bg-alt), transparent)' }}
      />
      <span
        className="absolute inset-x-0 bottom-0 h-10"
        style={{ background: 'linear-gradient(to top, var(--bg-alt), transparent)' }}
      />
    </div>
  );
}
