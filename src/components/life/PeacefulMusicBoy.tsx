import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STARS = [
  { x: 64, y: 66, r: 1.7, d: 0 },
  { x: 108, y: 48, r: 2.3, d: 0.7 },
  { x: 162, y: 82, r: 1.4, d: 1.2 },
  { x: 214, y: 52, r: 1.8, d: 0.3 },
  { x: 256, y: 94, r: 1.3, d: 1.6 },
  { x: 318, y: 58, r: 2.1, d: 0.9 },
  { x: 356, y: 112, r: 1.5, d: 1.8 },
  { x: 88, y: 132, r: 1.3, d: 1.1 },
  { x: 146, y: 142, r: 1.9, d: 0.4 },
  { x: 288, y: 148, r: 1.6, d: 1.4 },
  { x: 334, y: 172, r: 2.2, d: 0.2 },
  { x: 74, y: 192, r: 1.4, d: 1.9 },
];

const EQ_BARS = [
  0.28, 0.46, 0.64, 0.42, 0.78, 0.56, 0.96, 0.72, 0.92, 0.58, 0.82, 0.48, 0.68, 0.44, 0.3,
];

const NOD_DURATION = 2.5;
const NOTE_SPEED = 4.1;
const EQ_FACTOR = 0.85;

/**
 * Open, borderless animated editorial illustration of a boy sitting peacefully
 * under the stars, wearing headphones and listening to music — floating freely
 * on the page background with no enclosing card, controls, or frame.
 */
export function PeacefulMusicBoy() {
  const [burstId, setBurstId] = useState(0);

  return (
    <button
      type="button"
      onClick={() => setBurstId((n) => n + 1)}
      aria-label="Play a musical note burst around the boy listening to music"
      className="group relative block w-full cursor-pointer bg-transparent text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      {/* Soft ambient radial backlight melting smoothly into the page */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-8 bottom-10 rounded-full opacity-60 blur-3xl transition-opacity duration-500 group-hover:opacity-85"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, var(--accent-soft), var(--star-soft) 42%, transparent 72%)',
        }}
      />

      <svg
        viewBox="0 0 420 412"
        className="relative z-10 block h-auto w-full overflow-visible select-none"
        role="img"
        aria-label="Animated illustration of a boy sitting peacefully wearing headphones and listening to music"
      >
        <defs>
          <radialGradient id="pmb-moon-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--star)" stopOpacity="0.46" />
            <stop offset="48%" stopColor="var(--accent)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="pmb-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="pmb-ledge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--border-strong)" stopOpacity="0" />
            <stop offset="18%" stopColor="var(--border-strong)" stopOpacity="0.8" />
            <stop offset="82%" stopColor="var(--border-strong)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--border-strong)" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="pmb-ledge-fill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--surface)" stopOpacity="0" />
            <stop offset="22%" stopColor="var(--surface)" stopOpacity="0.72" />
            <stop offset="78%" stopColor="var(--surface)" stopOpacity="0.72" />
            <stop offset="100%" stopColor="var(--surface)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Distant ringed planet */}
        <g transform="translate(106 108) rotate(-18)" opacity="0.72">
          <ellipse cx="0" cy="0" rx="22" ry="5.5" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeOpacity="0.6" />
          <circle cx="0" cy="0" r="9.5" fill="var(--surface-soft)" stroke="var(--accent)" strokeWidth="1" />
          <path d="M -22 0 A 22 5.5 0 0 0 22 0" fill="none" stroke="var(--star)" strokeWidth="1.5" />
        </g>

        {/* Glowing Crescent Moon */}
        <motion.g
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="298" cy="104" r="68" fill="url(#pmb-moon-halo)" />
          <circle cx="298" cy="104" r="24" fill="var(--star)" opacity="0.92" />
          <circle cx="288" cy="97" r="20" fill="var(--bg)" opacity="0.92" />
        </motion.g>

        {/* Twinkling Stars */}
        {STARS.map((s, idx) => (
          <motion.circle
            key={idx}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={idx % 3 === 0 ? 'var(--star)' : 'var(--text)'}
            animate={{ opacity: [0.22, 0.96, 0.22], scale: [0.85, 1.25, 0.85] }}
            transition={{ duration: 2.8 + (idx % 4) * 0.65, delay: s.d, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        {/* Shooting star */}
        <motion.g
          initial={{ x: -30, y: 20, opacity: 0 }}
          animate={{ x: [20, 260], y: [30, 145], opacity: [0, 0.95, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 5.0, ease: 'easeOut' }}
        >
          <line x1="0" y1="0" x2="54" y2="26" stroke="var(--star)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="54" cy="26" r="2.2" fill="var(--text)" />
        </motion.g>

        {/* Ambient stardust motes */}
        {[
          { x: 96, y: 278, d: 0 },
          { x: 266, y: 264, d: 1.4 },
          { x: 332, y: 242, d: 2.3 },
          { x: 144, y: 238, d: 0.8 },
        ].map((m, idx) => (
          <motion.circle
            key={idx}
            cx={m.x}
            cy={m.y}
            r="2.2"
            fill="var(--star)"
            animate={{ y: [0, -28, 0], opacity: [0.15, 0.85, 0.15] }}
            transition={{ duration: 4.6 + idx * 0.7, delay: m.d, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        {/* Open Floating Ledge */}
        <rect x="24" y="324" width="372" height="12" rx="6" fill="url(#pmb-ledge-fill)" />
        <line x1="24" y1="324" x2="396" y2="324" stroke="url(#pmb-ledge)" strokeWidth="2" strokeLinecap="round" />

        {/* Potted Plant */}
        <g transform="translate(68 284)">
          <motion.g
            animate={{ rotate: [-2.5, 2.5, -2.5] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '50% 100%', transformBox: 'fill-box' }}
          >
            <path d="M 14 26 Q 4 10 2 2 Q 14 6 16 20 Z" fill="var(--accent)" opacity="0.85" />
            <path d="M 14 26 Q 24 8 28 2 Q 16 6 12 20 Z" fill="var(--star)" opacity="0.78" />
            <path d="M 14 25 Q 14 8 15 -4 Q 20 8 16 24 Z" fill="var(--accent)" opacity="0.92" />
          </motion.g>
          <path d="M 2 24 L 26 24 L 22 40 L 6 40 Z" fill="var(--surface-soft)" stroke="var(--border-strong)" strokeWidth="1.6" />
        </g>

        {/* Stargazing Telescope */}
        <g transform="translate(322 280)">
          <line x1="20" y1="44" x2="30" y2="20" stroke="var(--muted)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="40" y1="44" x2="30" y2="20" stroke="var(--muted)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="30" y1="44" x2="30" y2="20" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" />
          <g transform="translate(30 16) rotate(-28)">
            <rect x="-18" y="-5" width="44" height="10" rx="4" fill="var(--text)" opacity="0.88" />
            <rect x="20" y="-6.5" width="10" height="13" rx="2.5" fill="var(--accent)" />
            <rect x="-22" y="-3" width="6" height="6" rx="1.5" fill="var(--star)" />
          </g>
        </g>

        {/* Steaming Warm Mug */}
        <g transform="translate(274 299)">
          <rect x="0" y="6" width="19" height="19" rx="4" fill="var(--surface-soft)" stroke="var(--accent)" strokeWidth="1.5" />
          <path d="M 19 10 C 26 10, 26 21, 19 21" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" />
          <motion.path
            d="M 6 3 Q 2 -5 8 -13"
            fill="none"
            stroke="var(--text)"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeLinecap="round"
            animate={{ y: [2, -10], opacity: [0, 0.55, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M 13 3 Q 17 -6 11 -15"
            fill="none"
            stroke="var(--star)"
            strokeOpacity="0.5"
            strokeWidth="1.3"
            strokeLinecap="round"
            animate={{ y: [2, -12], opacity: [0, 0.6, 0] }}
            transition={{ duration: 3.1, delay: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>

        {/* Pulsing Music Aura */}
        <motion.circle
          cx="206"
          cy="198"
          r="62"
          fill="url(#pmb-aura)"
          animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.55, 0.95, 0.55] }}
          transition={{ duration: NOD_DURATION, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '50% 50%', transformBox: 'fill-box' }}
        />

        {/* Soundwave Rings */}
        {[0, 1].map((idx) => (
          <motion.circle
            key={idx}
            cx="198"
            cy="196"
            r="34"
            fill="none"
            stroke={idx === 0 ? 'var(--accent)' : 'var(--star)'}
            strokeWidth="1.4"
            initial={{ scale: 0.85, opacity: 0.55 }}
            animate={{ scale: [0.85, 2.05], opacity: [0.55, 0] }}
            transition={{
              duration: NOTE_SPEED * 0.68,
              delay: idx * (NOTE_SPEED * 0.34),
              repeat: Infinity,
              ease: 'easeOut',
            }}
            style={{ transformOrigin: '50% 50%', transformBox: 'fill-box' }}
          />
        ))}

        {/* Boy Sitting Peacefully & Listening to Music */}
        <g>
          <ellipse cx="198" cy="325" rx="64" ry="5.5" fill="var(--bg)" opacity="0.55" />
          <path d="M 244 325 C 244 308, 266 310, 268 325 Z" fill="var(--accent)" />
          <rect x="242" y="321" width="27" height="4.5" rx="2" fill="var(--text)" opacity="0.88" />

          <path
            d="M 164 325 L 160 294 C 160 274, 198 266, 214 266 C 234 266, 250 276, 252 325 L 222 325 L 214 286 L 194 325 Z"
            fill="var(--surface-soft)"
            stroke="var(--border-strong)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M 206 268 C 228 268, 240 278, 244 320"
            fill="none"
            stroke="var(--accent)"
            strokeOpacity="0.28"
            strokeWidth="2"
            strokeLinecap="round"
          />

          <motion.g
            animate={{ y: [0, -2.6, 0] }}
            transition={{ duration: NOD_DURATION * 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M 162 238 C 142 244, 138 266, 152 276 L 174 260 Z" fill="var(--accent)" opacity="0.72" />
            <path
              d="M 160 288 C 154 254, 168 230, 196 230 C 218 230, 228 250, 228 278 L 210 296 L 164 296 Z"
              fill="var(--accent)"
            />
            <path
              d="M 166 288 C 164 260, 174 242, 190 237"
              fill="none"
              stroke="var(--bg)"
              strokeOpacity="0.2"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path d="M 202 238 Q 204 252 202 263" fill="none" stroke="var(--text)" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />

            <path
              d="M 184 248 C 186 268, 210 274, 232 270 C 238 269, 240 279, 232 281 C 204 287, 176 278, 172 254"
              fill="var(--accent)"
              stroke="var(--bg)"
              strokeOpacity="0.16"
              strokeWidth="1.4"
            />
            <ellipse cx="236" cy="275" rx="8.5" ry="6.2" fill="#E6B89C" />
            <path d="M 232 271 C 236 269, 241 270, 243 274" fill="none" stroke="var(--star)" strokeOpacity="0.45" strokeWidth="1.2" />

            <path d="M 192 220 L 210 220 L 210 236 L 192 236 Z" fill="#DDA98B" />

            <motion.g
              animate={{ rotate: [-2.4, 3.2, -2.4], y: [0, 2.2, 0] }}
              transition={{ duration: NOD_DURATION, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '50% 95%', transformBox: 'fill-box' }}
            >
              <circle cx="204" cy="196" r="27" fill="#E9BEA1" />
              <path
                d="M 216 172 A 27 27 0 0 1 224 216"
                fill="none"
                stroke="var(--star)"
                strokeOpacity="0.45"
                strokeWidth="2.2"
              />
              <path d="M 211 195 Q 216 199 222 195" fill="none" stroke="#3E2A22" strokeWidth="2.1" strokeLinecap="round" />
              <path d="M 211 188 Q 216 186 222 188" fill="none" stroke="#3E2A22" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
              <ellipse cx="215" cy="202" rx="4.5" ry="2.4" fill="var(--accent)" opacity="0.22" />
              <path d="M 214 209 Q 220 213 225 208" fill="none" stroke="#5B3A2E" strokeWidth="1.8" strokeLinecap="round" />

              <path
                d="M 176 198 C 172 172, 192 160, 212 164 C 228 167, 236 180, 233 188 C 224 181, 214 180, 206 184 C 202 178, 194 180, 190 190 C 184 194, 180 204, 179 208 Z"
                fill="#1C1A28"
              />
              <motion.path
                d="M 183 177 C 175 170, 178 160, 190 166"
                fill="#1C1A28"
                animate={{ rotate: [-3, 3, -3] }}
                transition={{ duration: NOD_DURATION * 1.1, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '100% 100%', transformBox: 'fill-box' }}
              />

              <path d="M 193 208 C 188 224, 190 238, 197 247" fill="none" stroke="var(--text)" strokeOpacity="0.6" strokeWidth="1.5" />

              <path
                d="M 190 190 C 184 158, 212 154, 222 170"
                fill="none"
                stroke="var(--text)"
                strokeOpacity="0.9"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
              <path
                d="M 190 190 C 184 158, 212 154, 222 170"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <rect x="194" y="185" width="6" height="22" rx="3" fill="var(--bg)" opacity="0.65" />
              <rect x="180" y="182" width="19" height="27" rx="9" fill="var(--surface)" stroke="var(--text)" strokeWidth="2" />
              <motion.ellipse
                cx="189.5"
                cy="195.5"
                rx="4.6"
                ry="8"
                fill="var(--star)"
                animate={{ opacity: [0.55, 1, 0.55] }}
                transition={{ duration: NOD_DURATION, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.g>
          </motion.g>
        </g>

        {/* Drifting Musical Notes rising from Headphones */}
        {[
          { glyph: '♪', x: 162, y: 176, dx: -26, delay: 0, color: 'var(--accent)', size: 22 },
          { glyph: '♫', x: 182, y: 158, dx: -10, delay: NOTE_SPEED * 0.32, color: 'var(--star)', size: 20 },
          { glyph: '♩', x: 228, y: 160, dx: 24, delay: NOTE_SPEED * 0.62, color: 'var(--text)', size: 19 },
          { glyph: '♪', x: 146, y: 196, dx: -34, delay: NOTE_SPEED * 0.8, color: 'var(--star)', size: 17 },
        ].map((n, idx) => (
          <motion.text
            key={idx}
            x={n.x}
            y={n.y}
            fill={n.color}
            fontSize={n.size}
            fontWeight="700"
            initial={{ opacity: 0, y: 0, x: 0 }}
            animate={{
              opacity: [0, 0.95, 0.75, 0],
              y: [0, -52, -98, -124],
              x: [0, n.dx * 0.45, n.dx * 0.8, n.dx],
              rotate: [0, idx % 2 === 0 ? -12 : 12, 0],
            }}
            transition={{
              duration: NOTE_SPEED,
              delay: n.delay,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          >
            {n.glyph}
          </motion.text>
        ))}

        {/* Playful On-Click Musical Note Burst */}
        <AnimatePresence>
          {burstId > 0 && (
            <g key={burstId}>
              {['♪', '♫', '✦', '♪', '♫'].map((g, i) => {
                const angle = -Math.PI + (i / 4) * Math.PI;
                const dist = 85 + (i % 2) * 28;
                return (
                  <motion.text
                    key={i}
                    x={196}
                    y={184}
                    fill={i % 2 === 0 ? 'var(--star)' : 'var(--accent)'}
                    fontSize={i === 2 ? 20 : 22}
                    fontWeight="700"
                    initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
                    animate={{
                      opacity: 0,
                      scale: 1.3,
                      x: Math.cos(angle) * dist,
                      y: Math.sin(angle) * dist - 20,
                    }}
                    transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {g}
                  </motion.text>
                );
              })}
            </g>
          )}
        </AnimatePresence>

        {/* Live Animated Music Lines / Waveform Strip Below the Boy */}
        <g transform="translate(68 352)">
          {EQ_BARS.map((h, i) => {
            const peak = Math.round(h * 38 * EQ_FACTOR);
            return (
              <motion.rect
                key={i}
                x={i * 19}
                width="10"
                rx="5"
                fill={i % 2 === 0 ? 'var(--accent)' : 'var(--star)'}
                animate={{
                  height: [7, peak, 10],
                  y: [22, 26 - peak / 2, 21],
                }}
                transition={{
                  duration: NOD_DURATION * 0.58 + (i % 4) * 0.16,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                }}
                opacity="0.9"
              />
            );
          })}
        </g>
      </svg>
    </button>
  );
}
