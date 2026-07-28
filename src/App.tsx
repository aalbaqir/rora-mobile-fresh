import { useState, useEffect, useRef, useCallback } from 'react'

// ─── Brand tokens ─────────────────────────────────────────────────────────────
const R = {
  plum:          '#6E5A73',
  plumDark:      '#4A3A50',
  plumDeep:      '#2E1F35',
  plumMid:       '#5A4860',
  mauve:         '#B89CB6',
  mauvePale:     '#EDE4EC',
  champagne:     '#D8C3A5',
  champagneLight:'#EAD9C0',
  champagnePale: '#F5EDE0',
  ivory:         '#FAF7F2',
  mist:          '#F1ECE8',
  charcoal:      '#2E2A2F',
  charcoalMid:   '#504850',
  charcoalLight: '#8A7E8A',
  sage:          '#A8B7A2',
  sagePale:      '#E8EDE6',
  border:        '#E2D8DE',
  borderSoft:    '#EDE6EA',
  white:         '#FFFFFF',
}

type Screen =
  | 'splash' | 'login' | 'signup' | 'forgot' | 'twofa' | 'verify'
  | 'onboard-welcome' | 'onboard-goals' | 'onboard-personality' | 'onboard-love'
  | 'onboard-attachment' | 'onboard-dealbreakers' | 'onboard-timeline'
  | 'onboard-values' | 'onboard-complete'
  | 'home' | 'match' | 'match-detail' | 'messaging' | 'video-date'
  | 'concierge' | 'safety' | 'dashboard' | 'profile' | 'premium'

// ─── Unsplash helpers ─────────────────────────────────────────────────────────
const IMG = {
  lavender:   'photo-1464822759023-fed622ff2c3b',
  moonLake:   'photo-1470071459604-3b5ec3a7fe05',
  cherry:     'photo-1522748906645-95d8adfd52c7',
  golden:     'photo-1506905925346-21bda4d32df4',
  botanical:  'photo-1585320806297-9794b3e4abb3',
  candles:    'photo-1513475382585-d06e58bcb0e0',
  lavender2:  'photo-1499002238440-d264edd596ec',
  fog:        'photo-1490730141103-6cac27aaab94',
  couple1:    'photo-1507003211169-0a1dd7228f2d',
  couple2:    'photo-1539571696357-5a69c17a67c6',
  couple3:    'photo-1492562080023-ab3db95bfbce',
  couple4:    'photo-1488161628813-04466f872be2',
  woman:      'photo-1531746020798-e6953c6e8e04',
  dinner:     'photo-1414235077428-338989a2e8c0',
  garden:     'photo-1501854140801-50d01698950b',
  jazz:       'photo-1415201364774-f6f0bb35f28f',
  forest:     'photo-1448375240586-882707db888b',
}
const unsplash = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&auto=format`

// ─── Atmosphere™ — floating particles ─────────────────────────────────────────
function Atmosphere({ count = 12, dark = false }: { count?: number; dark?: boolean }) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 12,
    duration: 14 + Math.random() * 10,
    size: 3 + Math.random() * 5,
    shape: i % 3,
  }))
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          left: `${p.x}%`,
          bottom: '-20px',
          width: p.size,
          height: p.size,
          borderRadius: p.shape === 0 ? '50%' : p.shape === 1 ? '50% 0 50% 50%' : '2px',
          background: dark
            ? `rgba(184, 156, 182, ${0.3 + Math.random() * 0.3})`
            : `rgba(216, 195, 165, ${0.4 + Math.random() * 0.3})`,
          animation: `floatPetal ${p.duration}s ${p.delay}s linear infinite`,
          transform: 'rotate(45deg)',
        }} />
      ))}
      {/* twinkling stars */}
      {Array.from({ length: 8 }, (_, i) => (
        <div key={`star-${i}`} style={{
          position: 'absolute',
          left: `${10 + i * 11}%`,
          top: `${5 + (i % 3) * 15}%`,
          width: 3,
          height: 3,
          borderRadius: '50%',
          background: dark ? 'rgba(250, 247, 242, 0.6)' : 'rgba(184, 156, 182, 0.5)',
          animation: `twinkle ${2 + i * 0.7}s ${i * 0.4}s ease-in-out infinite`,
        }} />
      ))}
    </div>
  )
}

// ─── Rora Aura™ ripple effect ─────────────────────────────────────────────────
function AuraButton({
  onClick, children, style = {}, className = ''
}: {
  onClick?: () => void
  children: React.ReactNode
  style?: React.CSSProperties
  className?: string
}) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([])
  const ref = useRef<HTMLButtonElement>(null)

  const handleClick = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect()
    if (rect) {
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const id = Date.now()
      setRipples(prev => [...prev, { id, x, y }])
      setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600)
    }
    onClick?.()
  }

  return (
    <button ref={ref} onClick={handleClick} className={className} style={{ position: 'relative', overflow: 'hidden', ...style }}>
      {ripples.map(r => (
        <span key={r.id} style={{
          position: 'absolute',
          left: r.x,
          top: r.y,
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(216,195,165,0.8) 0%, rgba(184,156,182,0.4) 50%, transparent 100%)',
          transform: 'translate(-50%, -50%) scale(0)',
          animation: 'auraRipple 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          pointerEvents: 'none',
        }} />
      ))}
      {children}
    </button>
  )
}

// ─── Shared primitives ────────────────────────────────────────────────────────
function MobileFrame({ children, bg = R.ivory }: { children: React.ReactNode; bg?: string }) {
  return (
    <div style={{
      width: '100%', minHeight: '100vh',
      background: `linear-gradient(160deg, ${R.plumDeep} 0%, #1A1020 100%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px 16px',
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    }}>
      <div style={{
        width: '100%', maxWidth: 390, minHeight: 844,
        background: bg,
        borderRadius: 48,
        overflow: 'hidden',
        position: 'relative',
        boxShadow: `0 40px 100px rgba(46, 31, 53, 0.55), 0 8px 24px rgba(46, 31, 53, 0.4), inset 0 0 0 1px rgba(255,255,255,0.5)`,
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Status bar */}
        <div style={{
          height: 44, display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', padding: '0 28px', flexShrink: 0, zIndex: 10, position: 'relative',
        }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: R.charcoal, letterSpacing: '-0.3px' }}>9:41</span>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
              <rect x="0" y="3" width="3" height="9" rx="1" fill={R.charcoalMid} opacity="0.4"/>
              <rect x="4.5" y="2" width="3" height="10" rx="1" fill={R.charcoalMid} opacity="0.6"/>
              <rect x="9" y="0" width="3" height="12" rx="1" fill={R.charcoalMid} opacity="0.8"/>
              <rect x="13.5" y="0" width="3" height="12" rx="1" fill={R.charcoalMid}/>
            </svg>
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
              <path d="M8 2.4C10.4 2.4 12.6 3.4 14.2 5L15.6 3.6C13.6 1.4 10.9 0 8 0C5.1 0 2.4 1.4 0.4 3.6L1.8 5C3.4 3.4 5.6 2.4 8 2.4Z" fill={R.charcoalMid}/>
              <path d="M8 5.6C9.6 5.6 11 6.2 12.1 7.2L13.5 5.8C12 4.4 10.1 3.6 8 3.6C5.9 3.6 4 4.4 2.5 5.8L3.9 7.2C5 6.2 6.4 5.6 8 5.6Z" fill={R.charcoalMid} opacity="0.7"/>
              <circle cx="8" cy="10" r="2" fill={R.charcoalMid}/>
            </svg>
            <div style={{ width: 25, height: 12, border: `1.5px solid ${R.charcoalMid}`, borderRadius: 3, padding: '1.5px', display: 'flex' }}>
              <div style={{ flex: 1, background: R.charcoalMid, borderRadius: 1.5 }}/>
            </div>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

function Btn({ label, variant = 'primary', onClick, style = {} }: {
  label: string; variant?: 'primary' | 'secondary' | 'ghost' | 'champagne';
  onClick?: () => void; style?: React.CSSProperties
}) {
  const base: React.CSSProperties = {
    width: '100%', height: 54, borderRadius: 18,
    border: 'none', fontSize: 15, fontWeight: 600,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    cursor: 'pointer', letterSpacing: '-0.1px',
    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
    position: 'relative', overflow: 'hidden',
  }
  const variants: Record<string, React.CSSProperties> = {
    primary:    { background: `linear-gradient(135deg, ${R.plum}, ${R.plumDark})`, color: R.ivory, boxShadow: `0 8px 24px ${R.plum}40` },
    secondary:  { background: R.mauvePale, color: R.plum, border: `1.5px solid ${R.mauve}50` },
    ghost:      { background: 'transparent', color: R.charcoalMid, border: `1.5px solid ${R.border}` },
    champagne:  { background: `linear-gradient(135deg, ${R.champagne}, ${R.champagneLight})`, color: R.plumDark, boxShadow: `0 8px 24px ${R.champagne}50` },
  }
  return <AuraButton onClick={onClick} className={variant === 'primary' || variant === 'champagne' ? 'btn-glow' : ''} style={{ ...base, ...variants[variant], ...style }}>{label}</AuraButton>
}

function Input({ placeholder, type = 'text', label }: { placeholder: string; type?: string; label?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      {label && <span style={{ fontSize: 12, fontWeight: 600, color: R.charcoalLight, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</span>}
      <input type={type} placeholder={placeholder} style={{
        width: '100%', height: 54, borderRadius: 16,
        border: `1.5px solid ${R.border}`,
        background: 'rgba(255,255,255,0.7)',
        backdropFilter: 'blur(8px)',
        padding: '0 18px', fontSize: 15,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        color: R.charcoal, outline: 'none',
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
        onFocus={e => { e.target.style.borderColor = R.plum; e.target.style.boxShadow = `0 0 0 3px ${R.plum}18` }}
        onBlur={e => { e.target.style.borderColor = R.border; e.target.style.boxShadow = 'none' }}
      />
    </div>
  )
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      width: 40, height: 40, borderRadius: 13,
      border: `1.5px solid ${R.border}`,
      background: 'rgba(255,255,255,0.7)',
      backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
    }}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M10 3L5 8L10 13" stroke={R.charcoal} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>
  )
}

function Tag({ label, color = 'plum' }: { label: string; color?: 'plum' | 'champagne' | 'sage' | 'mauve' }) {
  const map = {
    plum:      { bg: R.mauvePale, text: R.plum },
    champagne: { bg: R.champagnePale, text: R.plumDark },
    sage:      { bg: R.sagePale, text: '#5a7454' },
    mauve:     { bg: R.mauvePale, text: R.plumMid },
  }
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '5px 12px', borderRadius: 100,
      fontSize: 12, fontWeight: 500,
      background: map[color].bg, color: map[color].text,
    }}>{label}</span>
  )
}

function ProgressBar({ total, current }: { total: number; current: number }) {
  return (
    <div style={{ height: 3, borderRadius: 2, background: R.border, overflow: 'hidden' }}>
      <div style={{
        height: '100%', borderRadius: 2,
        background: `linear-gradient(90deg, ${R.plum}, ${R.mauve})`,
        width: `${((current + 1) / total) * 100}%`,
        transition: 'width 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
      }} />
    </div>
  )
}

function CheckIcon({ color = R.plum, size = 16 }: { color?: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path d="M3 8L6.5 11.5L13 5" stroke={color} strokeWidth="2" strokeLinecap="round"/>
  </svg>
}

function ShieldIcon({ color = R.plum, size = 20 }: { color?: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
    <path d="M10 2L3 5V10C3 14.4 6.1 18.5 10 19C13.9 18.5 17 14.4 17 10V5L10 2Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" fill={R.mauvePale}/>
    <path d="M7 10L9 12L13 8" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
  </svg>
}

function StarFourIcon({ color = R.champagne, size = 14 }: { color?: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path d="M7 1L8.2 5.8L13 7L8.2 8.2L7 13L5.8 8.2L1 7L5.8 5.8L7 1Z" fill={color} opacity="0.9"/>
  </svg>
}

// ─── Relationship DNA — living circular rings visualization ───────────────────
function RelationshipDNA({ traits }: { traits: { label: string; value: number; color: string }[] }) {
  const cx = 100, cy = 100
  const radii = [72, 54, 38]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div style={{ position: 'relative', width: 200, height: 200 }}>
        <svg width="200" height="200" viewBox="0 0 200 200" style={{ overflow: 'visible' }}>
          {radii.map((r, i) => (
            <circle key={`t${i}`} cx={cx} cy={cy} r={r} fill="none" stroke={R.border} strokeWidth="7" />
          ))}
          {traits.slice(0, 3).map((t, i) => {
            const r = radii[i]
            const circ = 2 * Math.PI * r
            const dash = (t.value / 100) * circ
            return (
              <circle key={`r${i}`} cx={cx} cy={cy} r={r}
                fill="none" stroke={t.color} strokeWidth="7" strokeLinecap="round"
                strokeDasharray={`${dash} ${circ}`}
                strokeDashoffset={circ * 0.25}
                style={{
                  transition: 'stroke-dasharray 1.4s cubic-bezier(0.16,1,0.3,1)',
                  filter: `drop-shadow(0 0 5px ${t.color}70)`,
                  animation: `breathe ${3.5 + i}s ${i * 0.5}s ease-in-out infinite`,
                }}
              />
            )
          })}
          {/* soft center */}
          <circle cx={cx} cy={cy} r={24} fill={`${R.plum}14`} style={{ animation: 'breathe 4s ease-in-out infinite' }} />
          <circle cx={cx} cy={cy} r={15} fill={`${R.mauve}30`} />
          {/* orbiting dots */}
          {traits.slice(0, 3).map((t, i) => (
            <g key={`orb${i}`} style={{
              transformOrigin: `${cx}px ${cy}px`,
              animation: `orbiting ${4.5 + i * 1.2}s ${i * 0.9}s linear infinite`,
            }}>
              <circle cx={cx + radii[i]} cy={cy} r="4.5" fill={t.color} style={{ filter: `drop-shadow(0 0 3px ${t.color})` }} />
            </g>
          ))}
        </svg>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', pointerEvents: 'none' }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, color: R.plum, fontWeight: 400, lineHeight: 1 }}>{traits[0]?.value}%</div>
          <div style={{ fontSize: 9, color: R.charcoalLight, fontWeight: 600, letterSpacing: '0.06em', marginTop: 2 }}>AURA</div>
        </div>
      </div>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {traits.slice(0, 3).map(t => (
          <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: t.color, boxShadow: `0 0 6px ${t.color}80`, flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: 13, color: R.charcoalMid }}>{t.label}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: R.charcoal }}>{t.value}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function CompatBar({ label, value, color = R.plum }: { label: string; value: number; color?: string }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 13, color: R.charcoalMid, fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 13, color: R.charcoal, fontWeight: 600 }}>{value}%</span>
      </div>
      <div style={{ height: 5, borderRadius: 3, background: R.border }}>
        <div style={{
          height: 5, borderRadius: 3, width: `${value}%`,
          background: `linear-gradient(90deg, ${color}, ${R.mauve})`,
          transition: 'width 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
        }} />
      </div>
    </div>
  )
}

function NavBar({ active, onNav }: { active: string; onNav: (s: Screen) => void }) {
  const items = [
    { id: 'home',      label: 'Home',    d: 'M3 9.5L11 3L19 9.5V19C19 19.55 18.55 20 18 20H14V14H8V20H4C3.45 20 3 19.55 3 19V9.5Z' },
    { id: 'match',     label: 'Matches', d: 'M11 18.5S3 13 3 7.5C3 5.5 4.7 4 6.5 4C8 4 9.5 5 11 7C12.5 5 14 4 15.5 4C17.3 4 19 5.5 19 7.5C19 13 11 18.5 11 18.5Z' },
    { id: 'messaging', label: 'Messages',d: 'M4 4H18C18.55 4 19 4.45 19 5V14C19 14.55 18.55 15 18 15H7L3 19V5C3 4.45 3.45 4 4 4Z' },
    { id: 'dashboard', label: 'Journey', d: 'M11 3L13.2 8.5H19L14.5 11.8L16.2 17.5L11 14L5.8 17.5L7.5 11.8L3 8.5H8.8L11 3Z' },
    { id: 'profile',   label: 'Me',      d: 'M11 12C13.2 12 15 10.2 15 8C15 5.8 13.2 4 11 4C8.8 4 7 5.8 7 8C7 10.2 8.8 12 11 12ZM4 20C4 16.7 7.1 14 11 14C14.9 14 18 16.7 18 20' },
  ]
  return (
    <div style={{
      height: 84, background: 'rgba(250, 247, 242, 0.95)',
      backdropFilter: 'blur(20px)',
      borderTop: `1px solid ${R.borderSoft}`,
      display: 'flex', alignItems: 'flex-start', padding: '10px 4px 0', flexShrink: 0,
    }}>
      {items.map(item => {
        const isActive = active === item.id
        return (
          <button key={item.id} onClick={() => onNav(item.id as Screen)} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            background: 'none', border: 'none', cursor: 'pointer', padding: '6px 0',
          }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d={item.d} stroke={isActive ? R.plum : R.charcoalLight} strokeWidth="1.6"
                strokeLinejoin="round" strokeLinecap="round"
                fill={isActive ? `${R.plum}18` : 'none'}/>
            </svg>
            <span style={{
              fontSize: 10, fontWeight: isActive ? 600 : 400,
              color: isActive ? R.plum : R.charcoalLight,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}>{item.label}</span>
            {isActive && <div style={{ width: 4, height: 4, borderRadius: 2, background: R.champagne, marginTop: -2 }} />}
          </button>
        )
      })}
    </div>
  )
}

// ─── Immersive background wrapper ────────────────────────────────────────────
function SceneBg({ imgId, children, overlay = 'rgba(46,31,53,0.45)' }: {
  imgId: string; children: React.ReactNode; overlay?: string
}) {
  return (
    <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <img src={unsplash(imgId, 390, 900)} alt="" style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0,
      }} />
      <div style={{ position: 'absolute', inset: 0, background: overlay, zIndex: 1 }} />
      <Atmosphere dark count={14} />
      <div style={{ position: 'relative', zIndex: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  )
}

// ─── AUTH SCREENS ─────────────────────────────────────────────────────────────

function SplashScreen({ onNext }: { onNext: () => void }) {
  useEffect(() => { const t = setTimeout(onNext, 3200); return () => clearTimeout(t) }, [onNext])
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      <img src={unsplash(IMG.lavender, 390, 900)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(46,31,53,0.3) 0%, rgba(46,31,53,0.65) 100%)' }} />
      <Atmosphere dark count={18} />
      <div style={{ position: 'relative', zIndex: 2, flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0 }}>
        <div className="animate-scale-in" style={{ marginBottom: 24 }}>
          <div style={{
            width: 96, height: 96, borderRadius: 30,
            background: 'rgba(250, 247, 242, 0.12)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
              <path d="M26 44S10 33 10 20C10 15 14.3 11 19.5 11C22.8 11 25.5 13 26 16C26.5 13 29.2 11 32.5 11C37.7 11 42 15 42 20C42 33 26 44 26 44Z" fill="rgba(250,247,242,0.9)"/>
              <ellipse cx="26" cy="25" rx="7" ry="7" fill="rgba(110,90,115,0.35)"/>
              <path d="M22 25L25 28L30 22" stroke="rgba(250,247,242,0.95)" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
        </div>
        <div className="animate-fade-in" style={{ textAlign: 'center', animationDelay: '0.4s' }}>
          <div className="shimmer-text" style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: 56, fontWeight: 300, letterSpacing: '-1px', lineHeight: 1,
            marginBottom: 12,
          }}>Rora</div>
          <div style={{ fontSize: 14, color: 'rgba(250,247,242,0.65)', letterSpacing: '0.2em', fontWeight: 300 }}>
            LOVE IS IN THE AIR
          </div>
        </div>
        <div className="animate-fade-in" style={{ marginTop: 56, animationDelay: '1s' }}>
          <div style={{ width: 48, height: 2, borderRadius: 1, background: 'rgba(250,247,242,0.2)', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 1, background: 'rgba(250,247,242,0.7)', animation: 'splashGrow 2.8s ease-in-out forwards' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

function LoginScreen({ onNext, onSignup, onForgot }: { onNext: () => void; onSignup: () => void; onForgot: () => void }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      <img src={unsplash(IMG.cherry, 390, 900)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(46,31,53,0.2) 0%, rgba(46,31,53,0.7) 40%, rgba(46,31,53,0.92) 100%)' }} />
      <Atmosphere dark count={10} />
      <div className="animate-fade-in" style={{ position: 'relative', zIndex: 2, flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 28px 36px' }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'auto', marginTop: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(250,247,242,0.15)', border: '1px solid rgba(255,255,255,0.25)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path d="M10 17S4 13 4 7.5C4 5.5 5.8 4 8 4C9.3 4 10.4 4.8 10 6.5 10 4.8 11 4 12 4C14.2 4 16 5.5 16 7.5C16 13 10 17 10 17Z" fill="rgba(250,247,242,0.9)"/>
            </svg>
          </div>
          <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, color: R.ivory, fontWeight: 400 }}>Rora</span>
        </div>

        <div style={{ paddingTop: 160 }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, color: R.ivory, lineHeight: 1.1, marginBottom: 8, fontWeight: 300 }}>
            Welcome back.
          </div>
          <p style={{ fontSize: 14, color: 'rgba(250,247,242,0.65)', marginBottom: 28, lineHeight: 1.7 }}>
            Your journey to meaningful love continues here.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
            <div>
              <Input placeholder="Email address" type="email" label="Email" />
            </div>
            <Input placeholder="Password" type="password" label="Password" />
          </div>

          <button onClick={onForgot} style={{
            background: 'none', border: 'none', color: R.champagneLight,
            fontSize: 13, fontWeight: 500, cursor: 'pointer',
            textAlign: 'right', marginBottom: 20, width: '100%',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}>Forgot password?</button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Btn label="Sign In" onClick={onNext} />
            <Btn label="Continue with Apple" variant="ghost" style={{ color: R.ivory, borderColor: 'rgba(255,255,255,0.3)' }} />
          </div>

          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <span style={{ fontSize: 14, color: 'rgba(250,247,242,0.5)' }}>New to Rora? </span>
            <button onClick={onSignup} style={{
              background: 'none', border: 'none', color: R.champagneLight,
              fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}>Create account</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SignupScreen({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  return (
    <div className="animate-slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 28px 36px', overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <BackButton onClick={onBack} />
      </div>

      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, color: R.charcoal, lineHeight: 1.15, marginBottom: 8, fontWeight: 400 }}>
        Begin your story.
      </div>
      <p style={{ fontSize: 14, color: R.charcoalLight, marginBottom: 24, lineHeight: 1.7 }}>
        Rora matches you on who you truly are — your values, your vision, your soul.
      </p>

      {/* Trust row */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
        {['ID Verified', 'Background Checked', 'Safe Space'].map(b => (
          <div key={b} style={{
            flex: 1, padding: '9px 6px', borderRadius: 14,
            background: R.mauvePale, textAlign: 'center',
            border: `1px solid ${R.mauve}40`,
          }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: R.plum, lineHeight: 1.4 }}>{b}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1 }}><Input placeholder="First name" label="First Name" /></div>
          <div style={{ flex: 1 }}><Input placeholder="Last name" label="Last Name" /></div>
        </div>
        <Input placeholder="Email address" type="email" label="Email" />
        <Input placeholder="Create a password" type="password" label="Password" />
        <Input placeholder="Your birthday" type="date" label="Date of Birth" />
      </div>

      <p style={{ fontSize: 12, color: R.charcoalLight, lineHeight: 1.7, marginBottom: 20 }}>
        By continuing, you agree to our <span style={{ color: R.plum }}>Terms of Service</span> and <span style={{ color: R.plum }}>Privacy Policy</span>. We never sell your data.
      </p>

      <Btn label="Create My Account" onClick={onNext} />
    </div>
  )
}

function ForgotScreen({ onBack }: { onBack: () => void }) {
  const [sent, setSent] = useState(false)
  return (
    <div className="animate-slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 28px 36px' }}>
      <div style={{ marginBottom: 32 }}><BackButton onClick={onBack} /></div>
      {!sent ? (
        <>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 34, color: R.charcoal, marginBottom: 8, fontWeight: 400 }}>Reset password</div>
          <p style={{ fontSize: 14, color: R.charcoalLight, marginBottom: 32, lineHeight: 1.7 }}>
            Enter your email and we'll send a secure link.
          </p>
          <div style={{ marginBottom: 24 }}><Input placeholder="Email address" type="email" label="Email" /></div>
          <Btn label="Send Reset Link" onClick={() => setSent(true)} />
        </>
      ) : (
        <div className="animate-scale-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
          <div style={{ width: 80, height: 80, borderRadius: 24, background: R.mauvePale, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
            💌
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, color: R.charcoal, marginBottom: 8 }}>Check your inbox</div>
            <p style={{ fontSize: 15, color: R.charcoalLight, lineHeight: 1.7, maxWidth: 240 }}>
              We've sent a secure link to your email address.
            </p>
          </div>
          <Btn label="Back to Sign In" onClick={onBack} variant="ghost" style={{ marginTop: 16 } as React.CSSProperties} />
        </div>
      )}
    </div>
  )
}

function TwoFAScreen({ onNext }: { onNext: () => void }) {
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const r0 = useRef<HTMLInputElement>(null)
  const r1 = useRef<HTMLInputElement>(null)
  const r2 = useRef<HTMLInputElement>(null)
  const r3 = useRef<HTMLInputElement>(null)
  const r4 = useRef<HTMLInputElement>(null)
  const r5 = useRef<HTMLInputElement>(null)
  const refs = [r0, r1, r2, r3, r4, r5]
  return (
    <div className="animate-slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 28px 36px' }}>
      <div style={{ width: 64, height: 64, borderRadius: 20, background: R.mauvePale, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, fontSize: 30 }}>🔐</div>
      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, color: R.charcoal, marginBottom: 8, fontWeight: 400 }}>Two-step verification</div>
      <p style={{ fontSize: 14, color: R.charcoalLight, marginBottom: 36, lineHeight: 1.7 }}>
        Enter the 6-digit code sent to your phone ending in •••4821
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 36, justifyContent: 'center' }}>
        {code.map((v, i) => (
          <input key={i} ref={refs[i]} maxLength={1} value={v}
            onChange={e => {
              const next = [...code]; next[i] = e.target.value; setCode(next)
              if (e.target.value && i < 5) refs[i + 1]?.current?.focus()
            }}
            style={{
              width: 46, height: 56, borderRadius: 14,
              border: `2px solid ${v ? R.plum : R.border}`,
              background: v ? R.mauvePale : R.white,
              textAlign: 'center', fontSize: 22, fontWeight: 700,
              color: R.charcoal, outline: 'none', fontFamily: "'Cormorant Garamond', serif",
              transition: 'all 0.2s ease',
            }}
          />
        ))}
      </div>
      <Btn label="Verify Code" onClick={onNext} />
      <button style={{ background: 'none', border: 'none', color: R.plum, fontSize: 14, fontWeight: 500, cursor: 'pointer', textAlign: 'center', marginTop: 16, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Resend code
      </button>
    </div>
  )
}

function VerifyScreen({ onNext }: { onNext: () => void }) {
  const [step, setStep] = useState<'intro' | 'scanning' | 'done'>('intro')
  return (
    <div className="animate-slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 28px 36px' }}>
      {step === 'intro' && (
        <>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 34, color: R.charcoal, marginBottom: 8, fontWeight: 400 }}>Verify your identity</div>
          <p style={{ fontSize: 14, color: R.charcoalLight, marginBottom: 32, lineHeight: 1.7 }}>
            Every Rora member is verified. It keeps our sanctuary safe and authentic.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
            {[
              { emoji: '🪪', label: 'Government ID', desc: "Driver's license or passport" },
              { emoji: '🤳', label: 'Selfie Verification', desc: 'Quick liveness check' },
              { emoji: '✅', label: 'Instant Results', desc: 'Verified in under 60 seconds' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '14px 16px', borderRadius: 18, background: R.white, border: `1px solid ${R.border}` }}>
                <span style={{ fontSize: 24 }}>{item.emoji}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: R.charcoal }}>{item.label}</div>
                  <div style={{ fontSize: 13, color: R.charcoalLight }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <Btn label="Start Verification" onClick={() => setStep('scanning')} />
          <button onClick={onNext} style={{ background: 'none', border: 'none', color: R.charcoalLight, fontSize: 14, cursor: 'pointer', textAlign: 'center', marginTop: 12, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Do this later</button>
        </>
      )}
      {step === 'scanning' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          <div style={{ width: 200, height: 200, borderRadius: 100, border: `2px solid ${R.mauve}`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <div style={{ width: 180, height: 180, borderRadius: 90, background: R.mauvePale, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>🤳</div>
            <div style={{ position: 'absolute', inset: -6, borderRadius: '50%', border: `2px solid transparent`, borderTopColor: R.plum, animation: 'spin 1.2s linear infinite' }} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, color: R.charcoal, marginBottom: 6 }}>Scanning your face…</div>
            <div style={{ fontSize: 14, color: R.charcoalLight }}>Hold still and look at the camera</div>
          </div>
          <Btn label="Simulate Complete" onClick={() => setStep('done')} variant="ghost" />
        </div>
      )}
      {step === 'done' && (
        <div className="animate-scale-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
          <div style={{ width: 96, height: 96, borderRadius: 30, background: `linear-gradient(135deg, ${R.plum}, ${R.plumDark})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 20px 50px ${R.plum}40` }}>
            <CheckIcon color="white" size={44} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, color: R.charcoal, marginBottom: 8 }}>Identity confirmed</div>
            <p style={{ fontSize: 15, color: R.charcoalLight, lineHeight: 1.7, maxWidth: 240 }}>
              You're now a verified Rora member. Your aura badge is active.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 100, background: R.mauvePale }}>
            <ShieldIcon color={R.plum} />
            <span style={{ fontSize: 13, fontWeight: 600, color: R.plum }}>Identity Verified</span>
          </div>
          <Btn label="Continue" onClick={onNext} style={{ marginTop: 16 } as React.CSSProperties} />
        </div>
      )}
    </div>
  )
}

// ─── ONBOARDING ───────────────────────────────────────────────────────────────

function OnboardWelcome({ onNext }: { onNext: () => void }) {
  return (
    <div className="animate-fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <SceneBg imgId={IMG.botanical} overlay="rgba(46,31,53,0.5)">
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '28px' }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 38, color: R.ivory, fontWeight: 300, lineHeight: 1.2, marginBottom: 12 }}>
            Where meaningful<br />relationships begin.
          </div>
          <p style={{ fontSize: 14, color: 'rgba(250,247,242,0.75)', lineHeight: 1.8, marginBottom: 24 }}>
            Rora takes about 8 minutes to understand who you are — and then finds people who genuinely match your soul.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 28 }}>
            {['No right or wrong answers', 'Your answers stay private', 'Built for lasting love'].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 22, height: 22, borderRadius: 7, background: 'rgba(250,247,242,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CheckIcon color={R.champagneLight} size={12} />
                </div>
                <span style={{ fontSize: 14, color: 'rgba(250,247,242,0.8)' }}>{item}</span>
              </div>
            ))}
          </div>
          <Btn label="Begin Your Story" onClick={onNext} variant="champagne" />
        </div>
      </SceneBg>
    </div>
  )
}

function OnboardStep({ title, subtitle, children, step, total, onNext, onBack }: {
  title: string; subtitle?: string; children: React.ReactNode;
  step: number; total: number; onNext: () => void; onBack: () => void
}) {
  return (
    <div className="animate-slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '16px 28px 36px', overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <BackButton onClick={onBack} />
        <div style={{ flex: 1 }}><ProgressBar total={total} current={step} /></div>
        <span style={{ fontSize: 12, color: R.charcoalLight, fontWeight: 500 }}>{step + 1}/{total}</span>
      </div>
      <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, color: R.charcoal, marginBottom: 6, marginTop: 20, lineHeight: 1.2, fontWeight: 400 }}>{title}</div>
      {subtitle && <p style={{ fontSize: 14, color: R.charcoalLight, marginBottom: 24, lineHeight: 1.7 }}>{subtitle}</p>}
      <div style={{ flex: 1 }}>{children}</div>
      <div style={{ marginTop: 24 }}>
        <Btn label="Continue" onClick={onNext} />
      </div>
    </div>
  )
}

function OnboardGoals({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [selected, setSelected] = useState<string[]>([])
  const goals = [
    { emoji: '💍', label: 'Marriage', desc: 'Ready to find my life partner' },
    { emoji: '💑', label: 'Long-term relationship', desc: 'Looking for something serious' },
    { emoji: '🌱', label: 'Open to wherever it leads', desc: "Let's see where it goes" },
    { emoji: '👶', label: 'Starting a family', desc: 'Children are part of my plan' },
    { emoji: '🤝', label: 'A life partner', desc: 'Someone to grow old with' },
  ]
  return (
    <OnboardStep title="What are you looking for?" subtitle="Honesty here leads to deeper compatibility." step={0} total={8} onNext={onNext} onBack={onBack}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {goals.map(g => {
          const active = selected.includes(g.label)
          return (
            <button key={g.label} onClick={() => setSelected(s => s.includes(g.label) ? s.filter(x => x !== g.label) : [...s, g.label])} style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 18,
              background: active ? R.mauvePale : R.white,
              border: `2px solid ${active ? R.plum : R.border}`,
              cursor: 'pointer', transition: 'all 0.2s ease', textAlign: 'left',
            }}>
              <span style={{ fontSize: 22 }}>{g.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: R.charcoal }}>{g.label}</div>
                <div style={{ fontSize: 13, color: R.charcoalLight }}>{g.desc}</div>
              </div>
              {active && <CheckIcon color={R.plum} />}
            </button>
          )
        })}
      </div>
    </OnboardStep>
  )
}

function OnboardPersonality({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [mbti, setMbti] = useState('')
  const types = ['INTJ','INTP','ENTJ','ENTP','INFJ','INFP','ENFJ','ENFP','ISTJ','ISFJ','ESTJ','ESFJ','ISTP','ISFP','ESTP','ESFP']
  return (
    <OnboardStep title="Your personality" subtitle="Your MBTI and Big Five traits help us find your emotional counterpart." step={1} total={8} onNext={onNext} onBack={onBack}>
      <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 24 }}>
          {types.map(t => (
            <button key={t} onClick={() => setMbti(t)} style={{
              padding: '10px 4px', borderRadius: 12,
              border: `2px solid ${mbti === t ? R.plum : R.border}`,
              background: mbti === t ? R.mauvePale : R.white,
              fontSize: 13, fontWeight: 600, color: mbti === t ? R.plum : R.charcoalMid,
              cursor: 'pointer', transition: 'all 0.2s ease', fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}>{t}</button>
          ))}
        </div>
        <div style={{ fontWeight: 600, fontSize: 14, color: R.charcoal, marginBottom: 14 }}>Big Five</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { label: 'Openness', left: 'Traditional', right: 'Curious', value: 72 },
            { label: 'Conscientiousness', left: 'Spontaneous', right: 'Organized', value: 58 },
            { label: 'Extraversion', left: 'Introverted', right: 'Extraverted', value: 40 },
            { label: 'Agreeableness', left: 'Direct', right: 'Cooperative', value: 80 },
            { label: 'Stability', left: 'Sensitive', right: 'Resilient', value: 65 },
          ].map(t => (
            <div key={t.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: R.charcoalLight }}>{t.left}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: R.charcoal }}>{t.label}</span>
                <span style={{ fontSize: 11, color: R.charcoalLight }}>{t.right}</span>
              </div>
              <input type="range" defaultValue={t.value} style={{ width: '100%', accentColor: R.plum }} />
            </div>
          ))}
        </div>
      </>
    </OnboardStep>
  )
}

function OnboardLove({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [primary, setPrimary] = useState('')
  const langs = [
    { key: 'words', emoji: '💬', label: 'Words of Affirmation', desc: 'Verbal expressions of love' },
    { key: 'acts',  emoji: '🛠️', label: 'Acts of Service', desc: 'Actions speak louder' },
    { key: 'gifts', emoji: '🎁', label: 'Receiving Gifts', desc: 'Thoughtful, symbolic gestures' },
    { key: 'time',  emoji: '⏱️', label: 'Quality Time', desc: 'Undivided presence' },
    { key: 'touch', emoji: '🤗', label: 'Physical Touch', desc: 'Warmth and closeness' },
  ]
  return (
    <OnboardStep title="How do you love?" subtitle="Select your primary love language — the way you feel most cherished." step={2} total={8} onNext={onNext} onBack={onBack}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {langs.map(l => (
          <button key={l.key} onClick={() => setPrimary(l.key)} style={{
            display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 18,
            background: primary === l.key ? R.champagnePale : R.white,
            border: `2px solid ${primary === l.key ? R.champagne : R.border}`,
            cursor: 'pointer', transition: 'all 0.2s ease', textAlign: 'left',
          }}>
            <span style={{ fontSize: 22 }}>{l.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: R.charcoal }}>{l.label}</div>
              <div style={{ fontSize: 13, color: R.charcoalLight }}>{l.desc}</div>
            </div>
            {primary === l.key && <div style={{ width: 22, height: 22, borderRadius: 11, background: `linear-gradient(135deg, ${R.champagne}, ${R.mauve})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckIcon color={R.plumDark} size={12} />
            </div>}
          </button>
        ))}
      </div>
    </OnboardStep>
  )
}

function OnboardAttachment({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [selected, setSelected] = useState('')
  const styles = [
    { key: 'secure', emoji: '🔒', label: 'Secure', color: R.sage, bg: R.sagePale, desc: 'Comfortable with intimacy and independence. Trusts easily, communicates needs openly.' },
    { key: 'anxious', emoji: '💭', label: 'Anxious', color: R.champagne, bg: R.champagnePale, desc: 'Desires closeness but worries about connection. Values reassurance deeply.' },
    { key: 'avoidant', emoji: '🌊', label: 'Avoidant', color: R.mauve, bg: R.mauvePale, desc: 'Values independence. Sometimes finds vulnerability uncomfortable.' },
    { key: 'fearful', emoji: '🌀', label: 'Fearful-Avoidant', color: R.plumMid, bg: R.mauvePale, desc: 'Mixed feelings about intimacy — both yearning for and fearing it.' },
  ]
  return (
    <OnboardStep title="Your attachment style" subtitle="Understanding how you bond is the key to finding your right match." step={3} total={8} onNext={onNext} onBack={onBack}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {styles.map(s => (
          <button key={s.key} onClick={() => setSelected(s.key)} style={{
            display: 'flex', gap: 14, padding: '14px 16px', borderRadius: 18,
            background: selected === s.key ? s.bg : R.white,
            border: `2px solid ${selected === s.key ? s.color : R.border}`,
            cursor: 'pointer', transition: 'all 0.2s ease', textAlign: 'left',
          }}>
            <span style={{ fontSize: 22, marginTop: 2 }}>{s.emoji}</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: selected === s.key ? s.color : R.charcoal, marginBottom: 3 }}>{s.label}</div>
              <div style={{ fontSize: 12, color: R.charcoalLight, lineHeight: 1.6 }}>{s.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </OnboardStep>
  )
}

function OnboardDealbreakers({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [selected, setSelected] = useState<string[]>([])
  const items = ['Smoking', 'Heavy drinking', 'No children ever', 'Already has kids', 'Different religion', 'Long distance', 'No marriage plan', 'Different life pace', 'No pets', 'Debt issues', 'No ambition', 'Politics far apart']
  return (
    <OnboardStep title="Your deal-breakers" subtitle="These are non-negotiables. We'll honor them fully." step={4} total={8} onNext={onNext} onBack={onBack}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {items.map(item => {
          const active = selected.includes(item)
          return (
            <button key={item} onClick={() => setSelected(s => s.includes(item) ? s.filter(x => x !== item) : [...s, item])} style={{
              padding: '9px 16px', borderRadius: 100,
              border: `2px solid ${active ? R.plum : R.border}`,
              background: active ? R.mauvePale : R.white,
              fontSize: 13, fontWeight: 500,
              color: active ? R.plum : R.charcoalMid,
              cursor: 'pointer', transition: 'all 0.2s ease', fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}>{item}</button>
          )
        })}
      </div>
    </OnboardStep>
  )
}

function OnboardTimeline({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [timeline, setTimeline] = useState('')
  const [budget, setBudget] = useState(150)
  return (
    <OnboardStep title="Your future vision" subtitle="When are you hoping to settle down?" step={5} total={8} onNext={onNext} onBack={onBack}>
      <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 28 }}>
          {['Within 1 year', '1–2 years', '2–4 years', '5+ years', 'Not sure yet'].map(o => (
            <button key={o} onClick={() => setTimeline(o)} style={{
              padding: '13px 16px', borderRadius: 16,
              border: `2px solid ${timeline === o ? R.plum : R.border}`,
              background: timeline === o ? R.mauvePale : R.white,
              fontSize: 14, fontWeight: timeline === o ? 600 : 400,
              color: timeline === o ? R.plum : R.charcoal,
              cursor: 'pointer', transition: 'all 0.2s ease',
              textAlign: 'left', fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}>{o}</button>
          ))}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: R.charcoal, marginBottom: 4 }}>Monthly date budget</div>
          <div style={{ fontSize: 13, color: R.charcoalLight, marginBottom: 12 }}>
            Helps our Concierge suggest perfect experiences: <strong style={{ color: R.charcoal }}>${budget}/mo</strong>
          </div>
          <input type="range" min={50} max={500} step={25} value={budget} onChange={e => setBudget(Number(e.target.value))} style={{ width: '100%', accentColor: R.plum }} />
        </div>
      </>
    </OnboardStep>
  )
}

function OnboardValues({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [selected, setSelected] = useState<string[]>([])
  const values = ['Faith & Spirituality','Family First','Career Driven','Adventure & Travel','Financial Security','Health & Wellness','Creative Expression','Community Service','Personal Growth','Environmental','Intellectual Depth','Humor & Playfulness']
  return (
    <OnboardStep title="Your core values" subtitle="Choose up to 5. These shape your compatibility score most deeply." step={6} total={8} onNext={onNext} onBack={onBack}>
      <>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          {values.map(v => {
            const active = selected.includes(v)
            return (
              <button key={v} onClick={() => {
                if (active) setSelected(s => s.filter(x => x !== v))
                else if (selected.length < 5) setSelected(s => [...s, v])
              }} style={{
                padding: '10px 16px', borderRadius: 100,
                border: `2px solid ${active ? R.champagne : R.border}`,
                background: active ? R.champagnePale : R.white,
                fontSize: 13, fontWeight: 500,
                color: active ? R.plumDark : R.charcoalMid,
                cursor: 'pointer', transition: 'all 0.2s ease', fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}>{v}</button>
            )
          })}
        </div>
        <span style={{ fontSize: 12, color: R.charcoalLight }}>{selected.length}/5 selected</span>
      </>
    </OnboardStep>
  )
}

function OnboardComplete({ onNext }: { onNext: () => void }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      <SceneBg imgId={IMG.moonLake} overlay="rgba(46,31,53,0.55)">
        <div className="animate-scale-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 28px', gap: 24 }}>
          {/* Relationship DNA orb */}
          <div style={{ position: 'relative', width: 140, height: 140, marginBottom: 8 }}>
            <div className="animate-breathe" style={{
              width: 140, height: 140, borderRadius: 70,
              background: `radial-gradient(circle, ${R.plum}60, ${R.plumDeep}90)`,
              border: `2px solid ${R.mauve}40`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(12px)',
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, color: R.champagneLight, fontWeight: 300 }}>94%</div>
                <div style={{ fontSize: 11, color: 'rgba(250,247,242,0.6)' }}>Aura Match</div>
              </div>
            </div>
            {/* Orbiting particles */}
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                position: 'absolute', top: '50%', left: '50%', marginTop: -4, marginLeft: -4,
                width: 8, height: 8, borderRadius: 4,
                background: i === 0 ? R.champagne : i === 1 ? R.mauve : 'rgba(255,255,255,0.6)',
                animation: `orbiting ${3 + i}s ${i * 1.2}s linear infinite`,
                transformOrigin: '4px 4px',
              }} />
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 34, color: R.ivory, marginBottom: 10, lineHeight: 1.2, fontWeight: 300 }}>
              Your Rora profile<br />is ready.
            </div>
            <p style={{ fontSize: 14, color: 'rgba(250,247,242,0.7)', lineHeight: 1.8, maxWidth: 280 }}>
              Our AI has found 12 deeply compatible people nearby. Love is already in the air.
            </p>
          </div>

          <div style={{ width: '100%', padding: '20px 20px 12px', borderRadius: 24, background: 'rgba(250,247,242,0.08)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.14)' }}>
            <div style={{ fontSize: 11, color: 'rgba(250,247,242,0.5)', marginBottom: 16, fontWeight: 600, letterSpacing: '0.1em', textAlign: 'center' }}>RELATIONSHIP DNA</div>
            {/* Dark-mode styled DNA rings */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: 180, height: 180 }}>
                <svg width="180" height="180" viewBox="0 0 200 200" style={{ overflow: 'visible' }}>
                  {[72, 54, 38].map((r, i) => (
                    <circle key={`t${i}`} cx={100} cy={100} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7" />
                  ))}
                  {[
                    { value: 96, color: R.champagne },
                    { value: 84, color: R.mauve },
                    { value: 91, color: 'rgba(168,183,162,0.9)' },
                  ].map((t, i) => {
                    const r = [72, 54, 38][i]
                    const circ = 2 * Math.PI * r
                    const dash = (t.value / 100) * circ
                    return (
                      <circle key={`r${i}`} cx={100} cy={100} r={r} fill="none" stroke={t.color}
                        strokeWidth="7" strokeLinecap="round"
                        strokeDasharray={`${dash} ${circ}`} strokeDashoffset={circ * 0.25}
                        style={{ filter: `drop-shadow(0 0 5px ${t.color}90)`, animation: `breathe ${3.5 + i}s ${i * 0.5}s ease-in-out infinite` }}
                      />
                    )
                  })}
                  <circle cx={100} cy={100} r={22} fill="rgba(184,156,182,0.15)" style={{ animation: 'breathe 4s ease-in-out infinite' }} />
                  {[{ c: R.champagne, r: 72 }, { c: R.mauve, r: 54 }, { c: R.sage, r: 38 }].map((o, i) => (
                    <g key={`orb${i}`} style={{ transformOrigin: '100px 100px', animation: `orbiting ${4.5 + i * 1.2}s ${i * 0.9}s linear infinite` }}>
                      <circle cx={100 + o.r} cy={100} r="4" fill={o.c} style={{ filter: `drop-shadow(0 0 3px ${o.c})` }} />
                    </g>
                  ))}
                </svg>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: R.champagneLight, fontWeight: 300, lineHeight: 1 }}>96%</div>
                  <div style={{ fontSize: 9, color: 'rgba(250,247,242,0.45)', fontWeight: 600, letterSpacing: '0.06em' }}>AURA</div>
                </div>
              </div>
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 7, marginTop: 4 }}>
                {[
                  { label: 'Values Alignment', value: 96, color: R.champagne },
                  { label: 'Communication Style', value: 84, color: R.mauve },
                  { label: 'Emotional Intelligence', value: 91, color: R.sage },
                ].map(t => (
                  <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 4, background: t.color, boxShadow: `0 0 5px ${t.color}80`, flexShrink: 0 }} />
                    <span style={{ flex: 1, fontSize: 12, color: 'rgba(250,247,242,0.65)' }}>{t.label}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: t.color }}>{t.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <Btn label="Meet My Matches" onClick={onNext} variant="champagne" style={{ width: '100%' }} />
        </div>
      </SceneBg>
    </div>
  )
}

// ─── MAIN APP SCREENS ─────────────────────────────────────────────────────────

function HomeScreen({ onNav }: { onNav: (s: Screen) => void }) {
  return (
    <div className="summer-glow" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', background: R.ivory }}>
      {/* Hero section with immersive image */}
      <div style={{ position: 'relative', height: 220, flexShrink: 0, overflow: 'hidden' }}>
        <img src={unsplash(IMG.golden, 390, 440)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(46,31,53,0.2) 0%, rgba(250,247,242,1) 100%)' }} />
        <Atmosphere dark={false} count={6} />
        <div style={{ position: 'absolute', bottom: 16, left: 20, right: 20, zIndex: 2 }}>
          <div style={{ fontSize: 13, color: R.charcoalMid, fontWeight: 500, marginBottom: 2 }}>Good evening</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, color: R.charcoal, fontWeight: 400 }}>Priya ✨</div>
        </div>
        <button onClick={() => onNav('safety')} style={{
          position: 'absolute', top: 56, right: 20, zIndex: 3,
          width: 40, height: 40, borderRadius: 13, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)',
          border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <ShieldIcon color={R.plum} size={18} />
        </button>
      </div>

      <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* AI check-in */}
        <div style={{
          borderRadius: 24, overflow: 'hidden', position: 'relative',
          background: `linear-gradient(135deg, ${R.plum}, ${R.plumDark})`,
          padding: '20px',
        }}>
          <Atmosphere dark count={6} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <StarFourIcon color={R.champagneLight} size={12} />
              <span style={{ fontSize: 11, color: 'rgba(250,247,242,0.7)', fontWeight: 600, letterSpacing: '0.08em' }}>DAILY AURA CHECK-IN</span>
            </div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, color: R.ivory, marginBottom: 14, lineHeight: 1.4 }}>
              How are you feeling about love today?
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['✨ Open', '😌 Calm', '💭 Reflective'].map(e => (
                <AuraButton key={e} style={{
                  padding: '8px 12px', borderRadius: 12,
                  background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)',
                  fontSize: 12, color: R.ivory, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}>{e}</AuraButton>
              ))}
            </div>
          </div>
        </div>

        {/* Today's Matches */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: R.charcoal, fontWeight: 400 }}>Today's Connections</div>
          <button onClick={() => onNav('match')} style={{ background: 'none', border: 'none', color: R.plum, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>See all</button>
        </div>

        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', margin: '0 -22px', padding: '0 22px 4px' }}>
          {[
            { name: 'Marcus, 31', score: 94, loc: 'Brooklyn', img: IMG.couple1, tags: ['Secure', 'ENFJ'] },
            { name: 'James, 33', score: 87, loc: 'Manhattan', img: IMG.couple2, tags: ['Words', 'INTJ'] },
            { name: 'David, 29', score: 82, loc: 'Jersey City', img: IMG.couple3, tags: ['Quality', 'INFP'] },
          ].map(m => (
            <div key={m.name} onClick={() => onNav('match-detail')} className="card-lift" style={{
              width: 155, flexShrink: 0, borderRadius: 22, overflow: 'hidden',
              background: R.white, border: `1px solid ${R.borderSoft}`,
              boxShadow: '0 4px 20px rgba(110,90,115,0.08)',
            }}>
              <div style={{ height: 180, overflow: 'hidden', position: 'relative', background: R.mauvePale }}>
                <img src={unsplash(m.img, 310, 360)} alt={m.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 55%, rgba(46,26,53,0.5) 100%)' }} />
                <div style={{
                  position: 'absolute', top: 8, right: 8,
                  background: 'rgba(250,247,242,0.92)', backdropFilter: 'blur(8px)',
                  borderRadius: 10, padding: '4px 8px', display: 'flex', alignItems: 'center', gap: 4,
                }}>
                  <div style={{ width: 6, height: 6, borderRadius: 3, background: R.plum }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: R.charcoal }}>{m.score}%</span>
                </div>
              </div>
              <div style={{ padding: '10px 12px' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: R.charcoal, marginBottom: 2 }}>{m.name}</div>
                <div style={{ fontSize: 11, color: R.charcoalLight, marginBottom: 8 }}>{m.loc}</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {m.tags.map(t => <Tag key={t} label={t} color="plum" />)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* AI Insight */}
        <div style={{ borderRadius: 22, background: R.white, border: `1px solid ${R.borderSoft}`, padding: '16px', boxShadow: '0 4px 20px rgba(110,90,115,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <StarFourIcon color={R.champagne} size={14} />
            <span style={{ fontSize: 13, fontWeight: 600, color: R.charcoal }}>Aura Insight</span>
          </div>
          <p style={{ fontSize: 14, color: R.charcoalMid, lineHeight: 1.7, marginBottom: 12 }}>
            You and Marcus share a Secure attachment style and both value <strong>Quality Time</strong>. This pairing builds remarkably healthy communication from the very beginning.
          </p>
          <button onClick={() => onNav('match-detail')} style={{ background: 'none', border: 'none', color: R.plum, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif", padding: 0 }}>
            View Marcus's profile →
          </button>
        </div>

        {/* Daily Reflection */}
        <div style={{ borderRadius: 22, background: R.champagnePale, border: `1px solid ${R.champagne}50`, padding: '16px' }}>
          <div style={{ fontSize: 11, color: R.plumDark, fontWeight: 600, letterSpacing: '0.08em', marginBottom: 8 }}>DAILY REFLECTION</div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 19, color: R.charcoal, lineHeight: 1.5, marginBottom: 12, fontStyle: 'italic' }}>
            "What quality do you most admire in a future partner?"
          </div>
          <div style={{ width: '100%', minHeight: 56, borderRadius: 14, border: `1.5px solid ${R.champagne}60`, background: 'rgba(255,255,255,0.5)', padding: '10px 12px', fontSize: 13, color: R.charcoalLight }}>
            Tap to reflect…
          </div>
        </div>

        {/* Relationship tip */}
        <div style={{ borderRadius: 22, background: R.mauvePale, border: `1px solid ${R.mauve}30`, padding: '16px' }}>
          <div style={{ fontSize: 11, color: R.plum, fontWeight: 600, letterSpacing: '0.08em', marginBottom: 8 }}>RELATIONSHIP TIP</div>
          <p style={{ fontSize: 14, color: R.charcoalMid, lineHeight: 1.7 }}>
            Couples who discuss attachment styles early experience 40% less conflict in year one. Try bringing it up naturally in your third conversation.
          </p>
        </div>

        <div style={{ height: 8 }} />
      </div>
    </div>
  )
}

function MatchScreen({ onNav }: { onNav: (s: Screen) => void }) {
  const matches = [
    { name: 'Marcus', age: 31, loc: 'Brooklyn, NY', score: 94, img: IMG.couple1, job: 'Product Designer', revealed: true },
    { name: 'James', age: 33, loc: 'Manhattan, NY', score: 87, img: IMG.couple2, job: 'Architect', revealed: false },
    { name: 'David', age: 29, loc: 'Jersey City, NJ', score: 82, img: IMG.couple3, job: 'Therapist', revealed: false },
    { name: 'Tyler', age: 35, loc: 'Queens, NY', score: 79, img: IMG.couple4, job: 'Chef', revealed: false },
  ]
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: R.ivory }}>
      {/* Immersive summer header */}
      <div style={{ position: 'relative', height: 160, overflow: 'hidden', flexShrink: 0 }}>
        <img src={unsplash(IMG.lavender2, 390, 320)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(46,31,53,0.35) 0%, rgba(250,247,242,1) 100%)' }} />
        <Atmosphere dark={false} count={8} />
        <div style={{ position: 'absolute', bottom: 16, left: 24, right: 24 }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, color: R.charcoal, fontWeight: 400, marginBottom: 2 }}>Your Connections</div>
          <p style={{ fontSize: 13, color: R.charcoalLight }}>12 compatible souls are waiting to meet you.</p>
        </div>
      </div>
      <div style={{ padding: '12px 24px 0' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {['All', 'New', '90%+', 'Nearby'].map((f, i) => (
            <button key={f} style={{
              padding: '7px 14px', borderRadius: 100,
              background: i === 0 ? R.plum : R.white,
              border: `1.5px solid ${i === 0 ? R.plum : R.border}`,
              fontSize: 13, fontWeight: 500,
              color: i === 0 ? R.white : R.charcoalMid,
              cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}>{f}</button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 24px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {matches.map((m, i) => (
          <div key={m.name} onClick={() => onNav('match-detail')} className="card-lift" style={{
            borderRadius: 22, background: R.white, border: `1px solid ${R.borderSoft}`,
            overflow: 'hidden', display: 'flex',
            boxShadow: '0 4px 20px rgba(110,90,115,0.07)',
          }}>
            <div style={{ width: 100, height: 120, overflow: 'hidden', position: 'relative', flexShrink: 0, background: R.mauvePale }}>
              <img src={unsplash(m.img, 200, 240)} alt={m.name} style={{
                width: '100%', height: '100%', objectFit: 'cover',
                filter: m.revealed ? 'none' : 'blur(14px)',
                transition: 'filter 0.3s ease',
              }} />
              {!m.revealed && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(110,90,115,0.1)' }}>
                  <div style={{ background: 'rgba(255,255,255,0.9)', borderRadius: 10, padding: '4px 8px', fontSize: 11, fontWeight: 600, color: R.plum }}>Talk first</div>
                </div>
              )}
            </div>
            <div style={{ flex: 1, padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: R.charcoal }}>{m.name}, {m.age}</div>
                  <div style={{ fontSize: 12, color: R.charcoalLight }}>{m.job} · {m.loc}</div>
                </div>
                <div style={{ padding: '4px 10px', borderRadius: 100, background: m.score >= 90 ? R.mauvePale : R.mist, border: `1.5px solid ${m.score >= 90 ? R.mauve : R.border}` }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: m.score >= 90 ? R.plum : R.charcoalMid }}>{m.score}%</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                <Tag label="Secure" color="sage" />
                <Tag label={i % 2 === 0 ? 'ENFJ' : 'INTJ'} color="mauve" />
                {m.score >= 90 && <Tag label="Top Aura" color="champagne" />}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function MatchDetail({ onNav }: { onNav: (s: Screen) => void }) {
  const [tab, setTab] = useState<'overview' | 'compat' | 'flags'>('overview')
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', background: R.ivory }}>
      {/* Hero */}
      <div style={{ height: 340, position: 'relative', background: R.mauvePale, flexShrink: 0 }}>
        <img src={unsplash(IMG.couple1, 390, 680)} alt="Marcus" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0) 40%, rgba(46,26,53,0.75) 100%)' }} />
        <BackButton onClick={() => onNav('match')} />
        <div style={{ position: 'absolute', top: 60, left: 20 }}>
          <BackButton onClick={() => onNav('match')} />
        </div>
        <div style={{ position: 'absolute', bottom: 20, left: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <ShieldIcon color="white" size={16} />
            <span style={{ fontSize: 12, color: 'rgba(250,247,242,0.85)', fontWeight: 500 }}>Verified</span>
          </div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, color: R.ivory, fontWeight: 300 }}>Marcus, 31</div>
          <div style={{ fontSize: 13, color: 'rgba(250,247,242,0.75)' }}>Product Designer · Brooklyn, NY</div>
        </div>
        <div style={{ position: 'absolute', top: 60, right: 20, background: 'rgba(250,247,242,0.92)', backdropFilter: 'blur(12px)', borderRadius: 16, padding: '10px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: R.plum }}>94%</div>
          <div style={{ fontSize: 10, fontWeight: 600, color: R.charcoalLight }}>AURA MATCH</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: `1px solid ${R.border}`, background: R.white, flexShrink: 0 }}>
        {(['overview', 'compat', 'flags'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: '14px 8px', background: 'none', border: 'none',
            fontSize: 13, fontWeight: tab === t ? 600 : 400,
            color: tab === t ? R.plum : R.charcoalLight,
            borderBottom: `2px solid ${tab === t ? R.plum : 'transparent'}`,
            cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif", transition: 'all 0.2s',
          }}>{t === 'overview' ? 'Overview' : t === 'compat' ? 'Compatibility' : 'Green Flags'}</button>
        ))}
      </div>

      <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {tab === 'overview' && (
          <>
            <p style={{ fontSize: 15, color: R.charcoalMid, lineHeight: 1.8, fontStyle: 'italic', fontFamily: "'Cormorant Garamond', serif" }}>
              "I believe the best relationships are built on honesty, humor, and shared growth. I love cooking elaborate Sunday meals, hiking in the Catskills, and long conversations over very good coffee."
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['ENFJ', 'Secure Attachment', 'Quality Time', 'Marriage-minded', 'Dog Parent'].map(t => (
                <Tag key={t} label={t} color={t === 'Marriage-minded' ? 'champagne' : t === 'Secure Attachment' ? 'sage' : 'plum'} />
              ))}
            </div>
            <div style={{ borderRadius: 22, background: R.white, border: `1px solid ${R.border}`, padding: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: R.charcoal, marginBottom: 12 }}>Personality DNA</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[{ label: 'Openness', value: 88 }, { label: 'Conscientiousness', value: 74 }, { label: 'Agreeableness', value: 91 }].map(t => <CompatBar key={t.label} label={t.label} value={t.value} />)}
              </div>
            </div>
            <div style={{ borderRadius: 22, background: R.mauvePale, border: `1px solid ${R.mauve}30`, padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <StarFourIcon color={R.plum} size={12} />
                <span style={{ fontSize: 13, fontWeight: 600, color: R.charcoal }}>Aura Insight</span>
              </div>
              <p style={{ fontSize: 13, color: R.charcoalMid, lineHeight: 1.7 }}>
                Marcus's Openness pairs beautifully with your Creative Expression value. You're both likely to enjoy novel experiences and conversations that go deep.
              </p>
            </div>
          </>
        )}
        {tab === 'compat' && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Values Alignment', value: 96 },
                { label: 'Communication Style', value: 91 },
                { label: 'Attachment Compatibility', value: 88 },
                { label: 'Love Language Match', value: 84 },
                { label: 'Life Timeline', value: 80 },
                { label: 'Lifestyle Overlap', value: 76 },
              ].map(item => <CompatBar key={item.label} label={item.label} value={item.value} />)}
            </div>
            <div style={{ borderRadius: 22, background: R.champagnePale, border: `1px solid ${R.champagne}40`, padding: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: R.plumDark, marginBottom: 8 }}>Growth Areas to Explore</div>
              {['Family planning timeline (you: 1–2yr, Marcus: 2–4yr)', 'Financial planning styles may differ slightly'].map(a => (
                <div key={a} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <span style={{ color: R.champagne }}>○</span>
                  <span style={{ fontSize: 13, color: R.charcoalMid, lineHeight: 1.5 }}>{a}</span>
                </div>
              ))}
            </div>
            <div style={{ borderRadius: 22, background: R.white, border: `1px solid ${R.border}`, padding: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: R.charcoal, marginBottom: 12 }}>Connection Timeline</div>
              {['Matched today', 'Photo reveals after 3 messages', 'Video date unlocks after 7 days'].map((m, i) => (
                <div key={m} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 8, flexShrink: 0, background: i === 0 ? `linear-gradient(135deg, ${R.plum}, ${R.plumDark})` : R.border, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {i === 0 ? <CheckIcon color="white" size={12} /> : <span style={{ fontSize: 10, color: R.charcoalLight }}>{i + 1}</span>}
                  </div>
                  <span style={{ fontSize: 13, color: i === 0 ? R.charcoal : R.charcoalLight, fontWeight: i === 0 ? 500 : 400, paddingTop: 4 }}>{m}</span>
                </div>
              ))}
            </div>
          </>
        )}
        {tab === 'flags' && (
          <>
            <div style={{ borderRadius: 22, background: R.sagePale, border: `1px solid ${R.sage}30`, padding: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#4E6E4A', marginBottom: 10 }}>🌿 Green Flags</div>
              {['Emotionally available, uses "I" statements naturally', 'Has long-term friendships (7+ years)', 'Openly discusses therapy and personal growth', 'Family-oriented, close with siblings', 'Financially stable, career grounded'].map(f => (
                <div key={f} style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                  <CheckIcon color={R.sage} size={14} />
                  <span style={{ fontSize: 13, color: R.charcoalMid, lineHeight: 1.5 }}>{f}</span>
                </div>
              ))}
            </div>
            <div style={{ borderRadius: 22, background: R.white, border: `1px solid ${R.border}`, padding: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: R.charcoal, marginBottom: 10 }}>💬 Conversation Starters</div>
              {[
                '"What does a perfect Sunday morning look like for you?"',
                '"You\'re a product designer — what problem in the world would you solve first?"',
                '"What\'s the most important thing you\'ve learned about yourself this year?"',
              ].map(q => (
                <div key={q} style={{ padding: '10px 14px', borderRadius: 14, background: R.mist, marginBottom: 8, fontSize: 13, color: R.charcoalMid, lineHeight: 1.6, fontStyle: 'italic' }}>{q}</div>
              ))}
            </div>
          </>
        )}
      </div>

      <div style={{ padding: '0 24px 28px', display: 'flex', gap: 12, flexShrink: 0 }}>
        <button style={{ width: 54, height: 54, borderRadius: 16, border: `1.5px solid ${R.border}`, background: R.white, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M4 10H16M16 10L11 5M16 10L11 15" stroke={R.charcoalLight} strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
        </button>
        <div style={{ flex: 1 }}>
          <Btn label="Begin Conversation" onClick={() => onNav('messaging')} />
        </div>
      </div>
    </div>
  )
}

function MessagingScreen({ onNav }: { onNav: (s: Screen) => void }) {
  const [messages, setMessages] = useState([
    { from: 'them', text: "I noticed we matched on Quality Time as a love language. How do you usually spend your Sundays?", time: '2:14 PM' },
    { from: 'me', text: "Long walks, a good book, and ideally a really beautiful brunch. You?", time: '2:22 PM' },
    { from: 'them', text: "I cook a big breakfast and listen to jazz. We should compare notes sometime 😄", time: '2:31 PM' },
  ])
  const [health] = useState(88)
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: R.ivory }}>
      <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: `1px solid ${R.border}`, background: R.white }}>
        <BackButton onClick={() => onNav('match-detail')} />
        <div style={{ width: 44, height: 44, borderRadius: 14, overflow: 'hidden', background: R.mauvePale }}>
          <img src={unsplash(IMG.couple1, 88, 88)} alt="Marcus" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: R.charcoal }}>Marcus</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: 3, background: R.sage }} />
            <span style={{ fontSize: 12, color: R.charcoalLight }}>Online</span>
          </div>
        </div>
        <button onClick={() => onNav('video-date')} style={{
          padding: '7px 12px', borderRadius: 10, background: R.mauvePale, border: `1px solid ${R.mauve}50`,
          fontSize: 12, fontWeight: 600, color: R.plum, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}>📹 Video Date</button>
      </div>

      {/* Health bar */}
      <div style={{ padding: '10px 20px', background: R.white, borderBottom: `1px solid ${R.border}`, display: 'flex', alignItems: 'center', gap: 10 }}>
        <StarFourIcon color={R.plum} size={12} />
        <span style={{ fontSize: 12, color: R.charcoalMid }}>Conversation health</span>
        <div style={{ flex: 1, height: 4, borderRadius: 2, background: R.border }}>
          <div style={{ width: `${health}%`, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${R.plum}, ${R.mauve})` }} />
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: R.plum }}>{health}%</span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* AI Prompt */}
        <div style={{ alignSelf: 'center', padding: '10px 16px', borderRadius: 16, background: R.champagnePale, border: `1px solid ${R.champagne}50`, maxWidth: 280, textAlign: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: R.plumDark, marginBottom: 4 }}>✨ RORA PROMPT</div>
          <div style={{ fontSize: 13, color: R.charcoalMid, lineHeight: 1.5, fontStyle: 'italic' }}>"What's a small thing that brings you unexpected joy?"</div>
        </div>

        {messages.map((m, i) => (
          <div key={i} className="msg-appear" style={{
            display: 'flex', flexDirection: m.from === 'me' ? 'row-reverse' : 'row', gap: 8, alignItems: 'flex-end',
            animationDelay: `${i * 0.08}s`,
          }}>
            {m.from === 'them' && (
              <div style={{ width: 32, height: 32, borderRadius: 11, overflow: 'hidden', flexShrink: 0, background: R.mauvePale }}>
                <img src={unsplash(IMG.couple1, 64, 64)} alt="Marcus" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            )}
            <div className={i === messages.length - 1 && m.from === 'me' ? 'msg-shimmer' : ''} style={{
              maxWidth: '72%', padding: '12px 15px',
              borderRadius: m.from === 'me' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
              background: m.from === 'me' ? `linear-gradient(135deg, ${R.plum}, ${R.plumDark})` : R.white,
              border: m.from === 'them' ? `1px solid ${R.border}` : 'none',
              boxShadow: m.from === 'me' ? `0 6px 20px ${R.plum}30` : 'none',
            }}>
              <div style={{ fontSize: 14, color: m.from === 'me' ? R.ivory : R.charcoal, lineHeight: 1.6 }}>{m.text}</div>
              <div style={{ fontSize: 11, color: m.from === 'me' ? 'rgba(250,247,242,0.5)' : R.charcoalLight, marginTop: 4, textAlign: 'right' }}>{m.time}</div>
            </div>
          </div>
        ))}

        {/* Icebreaker */}
        <div style={{ borderRadius: 18, background: R.mauvePale, border: `1px solid ${R.mauve}30`, padding: '14px' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: R.plum, marginBottom: 8 }}>🎴 Icebreaker</div>
          <div style={{ fontSize: 14, color: R.charcoal, fontWeight: 600, marginBottom: 8 }}>"Would You Rather…"</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {['🏔️ Mountains forever', '🏖️ Beach forever'].map(o => (
              <AuraButton key={o} style={{
                flex: 1, padding: '9px', borderRadius: 12, background: R.white,
                border: `1.5px solid ${R.border}`, fontSize: 12, color: R.charcoalMid,
                cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}>{o}</AuraButton>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '12px 16px 28px', background: R.white, borderTop: `1px solid ${R.border}`, display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        <AuraButton style={{
          width: 40, height: 40, borderRadius: 13,
          background: R.champagnePale, border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0,
        }}>✨</AuraButton>
        <div style={{ flex: 1, minHeight: 40, borderRadius: 16, border: `1.5px solid ${R.border}`, background: R.mist, padding: '10px 14px', fontSize: 14, color: R.charcoalLight, cursor: 'text' }}>
          Type a message…
        </div>
        <AuraButton onClick={() => {}} style={{
          width: 40, height: 40, borderRadius: 13,
          background: `linear-gradient(135deg, ${R.plum}, ${R.plumDark})`,
          border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          boxShadow: `0 6px 16px ${R.plum}40`,
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 8L14 2L8 14L7 9L2 8Z" fill="white"/>
          </svg>
        </AuraButton>
      </div>
    </div>
  )
}

function VideoDateScreen({ onNav }: { onNav: (s: Screen) => void }) {
  const [step, setStep] = useState<'pre' | 'live' | 'post'>('pre')
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: R.ivory }}>
      {step === 'pre' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
          <SceneBg imgId={IMG.candles} overlay="rgba(46,31,53,0.6)">
            <div style={{ padding: '24px 28px 0' }}>
              <BackButton onClick={() => onNav('messaging')} />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '28px' }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 34, color: R.ivory, fontWeight: 300, lineHeight: 1.2, marginBottom: 12 }}>
                Guided Video Date
              </div>
              <p style={{ fontSize: 14, color: 'rgba(250,247,242,0.75)', lineHeight: 1.8, marginBottom: 24 }}>
                Our AI host guides your conversation with thoughtful prompts, gentle timing, and shared activities.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
                {[
                  { emoji: '🤖', label: 'AI Host', desc: 'Gentle prompts every 5 minutes' },
                  { emoji: '⏱️', label: '30-minute session', desc: 'Perfect for a first video date' },
                  { emoji: '🎮', label: 'Shared games', desc: 'Personality-matched activities' },
                  { emoji: '💌', label: 'Post-date reflection', desc: 'AI-guided debrief afterward' },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '12px 14px', borderRadius: 18, background: 'rgba(250,247,242,0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.15)' }}>
                    <span style={{ fontSize: 20 }}>{item.emoji}</span>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: R.ivory }}>{item.label}</div>
                      <div style={{ fontSize: 12, color: 'rgba(250,247,242,0.65)' }}>{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <Btn label="Start Video Date with Marcus" onClick={() => setStep('live')} variant="champagne" />
            </div>
          </SceneBg>
        </div>
      )}
      {step === 'live' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0d0d18', position: 'relative' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <img src={unsplash(IMG.couple1, 390, 500)} alt="Marcus" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
            <div style={{ position: 'absolute', bottom: 16, right: 16, width: 90, height: 120, borderRadius: 18, overflow: 'hidden', border: '2px solid white', background: '#3a2a40', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 32 }}>🤳</span>
            </div>
            <Atmosphere dark count={8} />
          </div>
          <div style={{ padding: '12px 20px', background: 'rgba(13,13,24,0.9)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 11, color: 'rgba(250,247,242,0.5)', fontWeight: 600 }}>GUIDED DATE</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: R.ivory, fontFamily: 'monospace' }}>12:34</div>
            <AuraButton onClick={() => setStep('post')} style={{ padding: '7px 14px', borderRadius: 10, background: `${R.plum}90`, border: 'none', color: R.ivory, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>End Date</AuraButton>
          </div>
          <div style={{ padding: '12px 20px 28px', background: 'rgba(13,13,24,0.95)' }}>
            <div style={{ borderRadius: 18, padding: '14px', background: 'rgba(110,90,115,0.3)', border: '1px solid rgba(184,156,182,0.4)' }}>
              <div style={{ fontSize: 11, color: R.mauve, fontWeight: 600, marginBottom: 6 }}>✨ RORA HOST</div>
              <div style={{ fontSize: 14, color: R.ivory, lineHeight: 1.6 }}>
                "Marcus, if you could travel anywhere with someone important to you, where would you go and why?"
              </div>
            </div>
          </div>
        </div>
      )}
      {step === 'post' && (
        <div style={{ flex: 1, padding: '24px 28px', display: 'flex', flexDirection: 'column', overflowY: 'auto', background: R.ivory }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30, color: R.charcoal, marginBottom: 8, fontWeight: 400 }}>Post-Date Reflection</div>
          <p style={{ fontSize: 14, color: R.charcoalLight, lineHeight: 1.7, marginBottom: 24 }}>How did it feel? Your reflection helps Rora coach you beautifully.</p>
          {['Overall, the date felt…', 'I was most surprised by…', 'One thing I want to explore more…'].map(q => (
            <div key={q} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: R.charcoal, marginBottom: 8 }}>{q}</div>
              <div style={{ width: '100%', height: 72, borderRadius: 16, border: `1.5px solid ${R.border}`, background: R.white, padding: '12px', fontSize: 14, color: R.charcoalLight }}>Tap to write…</div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            {['💫 Amazing', '😊 Good', '😐 OK', '😞 Not great'].map(e => (
              <AuraButton key={e} style={{ flex: 1, padding: '10px 4px', borderRadius: 14, border: `1.5px solid ${R.border}`, background: R.white, fontSize: 12, color: R.charcoalMid, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{e}</AuraButton>
            ))}
          </div>
          <Btn label="Save Reflection" onClick={() => onNav('messaging')} />
        </div>
      )}
    </div>
  )
}

function ConciergeScreen({ onNav }: { onNav: (s: Screen) => void }) {
  const [budget, setBudget] = useState(150)
  const dates = [
    { name: 'Sunday Brunch at Gramercy Tavern', type: 'Dining', cost: 90, img: IMG.dinner, tags: ['Intimate', 'Classic'] },
    { name: 'Brooklyn Botanic Garden + Picnic', type: 'Outdoor', cost: 35, img: IMG.garden, tags: ['Romantic', 'Relaxed'] },
    { name: 'Jazz Night at Blue Note', type: 'Entertainment', cost: 120, img: IMG.jazz, tags: ['Cultural', 'Elegant'] },
  ]
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', background: R.ivory }}>
      <div style={{ position: 'relative', height: 200, overflow: 'hidden', flexShrink: 0 }}>
        <img src={unsplash(IMG.lavender2, 390, 400)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(46,31,53,0.3) 0%, rgba(250,247,242,1) 100%)' }} />
        <Atmosphere dark={false} count={6} />
        <div style={{ position: 'absolute', top: 56, left: 20 }}><BackButton onClick={() => onNav('home')} /></div>
        <div style={{ position: 'absolute', bottom: 20, left: 24 }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, color: R.charcoal, fontWeight: 400 }}>Date Concierge</div>
        </div>
      </div>
      <div style={{ padding: '0 24px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ borderRadius: 24, background: `linear-gradient(135deg, ${R.plum}, ${R.plumDark})`, padding: '20px', position: 'relative', overflow: 'hidden' }}>
          <Atmosphere dark count={6} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: 11, color: 'rgba(250,247,242,0.6)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: 6 }}>AI DATE PLANNER</div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, color: R.ivory, marginBottom: 14, lineHeight: 1.4 }}>
              Crafted for you and Marcus…
            </div>
            <div style={{ fontSize: 13, color: 'rgba(250,247,242,0.7)', marginBottom: 4 }}>Your budget for this date</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: R.ivory, fontFamily: "'Cormorant Garamond', serif", marginBottom: 10 }}>${budget}</div>
            <input type="range" min={25} max={500} step={25} value={budget} onChange={e => setBudget(Number(e.target.value))} style={{ width: '100%', accentColor: 'white' }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {dates.filter(d => d.cost <= budget).map(d => (
            <div key={d.name} style={{ borderRadius: 22, background: R.white, border: `1px solid ${R.borderSoft}`, overflow: 'hidden', boxShadow: '0 4px 20px rgba(110,90,115,0.07)' }}>
              <div style={{ height: 130, overflow: 'hidden', background: R.mauvePale, position: 'relative' }}>
                <img src={unsplash(d.img, 390, 260)} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(46,26,53,0.4) 100%)' }} />
              </div>
              <div style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, color: R.charcoal, flex: 1, lineHeight: 1.3 }}>{d.name}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: R.plum, marginLeft: 12 }}>${d.cost}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                  <Tag label={d.type} color="plum" />
                  {d.tags.map(t => <Tag key={t} label={t} color="champagne" />)}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ flex: 2 }}><Btn label="Reserve" variant="primary" style={{ height: 42, fontSize: 14 }} /></div>
                  <div style={{ flex: 1 }}><Btn label="Split" variant="ghost" style={{ height: 42, fontSize: 13 }} /></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SafetyCenterScreen({ onNav }: { onNav: (s: Screen) => void }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', background: R.ivory }}>
      <div style={{ position: 'relative', height: 180, overflow: 'hidden', flexShrink: 0 }}>
        <img src={unsplash(IMG.forest, 390, 360)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(46,31,53,0.4) 0%, rgba(250,247,242,1) 100%)' }} />
        <div style={{ position: 'absolute', top: 56, left: 20 }}><BackButton onClick={() => onNav('home')} /></div>
        <div style={{ position: 'absolute', bottom: 16, left: 24 }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, color: R.charcoal }}>Safety Center</div>
        </div>
      </div>

      <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ borderRadius: 24, background: `linear-gradient(135deg, ${R.plum}, ${R.plumDark})`, padding: '24px', display: 'flex', alignItems: 'center', gap: 20, overflow: 'hidden', position: 'relative' }}>
          <Atmosphere dark count={6} />
          <div style={{ flex: 1, position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: 11, color: 'rgba(250,247,242,0.6)', fontWeight: 600, letterSpacing: '0.08em', marginBottom: 4 }}>YOUR SAFETY SCORE</div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, color: R.ivory, marginBottom: 4, fontWeight: 300 }}>Excellent</div>
            <div style={{ fontSize: 13, color: 'rgba(250,247,242,0.7)' }}>All verifications complete</div>
          </div>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, position: 'relative', zIndex: 1 }}>🛡️</div>
        </div>

        <div style={{ borderRadius: 22, background: R.white, border: `1px solid ${R.border}`, padding: '16px' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: R.charcoal, marginBottom: 14 }}>Verification Status</div>
          {[
            { label: 'Identity Verified', status: 'complete', sub: "Driver's license confirmed" },
            { label: 'Background Check', status: 'complete', sub: 'No issues found' },
            { label: 'Phone Verified', status: 'complete', sub: '•••-•••-4821' },
            { label: 'Premium References', status: 'pending', sub: '2 of 3 references confirmed' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 12, background: item.status === 'complete' ? R.mauvePale : R.champagnePale, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {item.status === 'complete' ? <CheckIcon color={R.plum} /> : <span style={{ fontSize: 14 }}>⏳</span>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: R.charcoal }}>{item.label}</div>
                <div style={{ fontSize: 12, color: R.charcoalLight }}>{item.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, color: R.charcoal, fontWeight: 400 }}>Safety Tools</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { emoji: '🆘', label: 'Emergency SOS', desc: 'Share your location instantly', color: '#8B4A4A', bg: '#FDF0F0' },
            { emoji: '📍', label: 'Share My Date Location', desc: 'Let trusted contacts know where you are', color: R.plum, bg: R.mauvePale },
            { emoji: '🚫', label: 'Block & Report', desc: 'Report inappropriate behavior', color: R.charcoalMid, bg: R.mist },
            { emoji: '📞', label: 'Safe Call Alias', desc: 'We call you with an exit excuse', color: R.plumDark, bg: R.champagnePale },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '14px 16px', borderRadius: 18, background: item.bg, border: `1px solid ${item.color}20`, cursor: 'pointer' }}>
              <span style={{ fontSize: 22 }}>{item.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: R.charcoal }}>{item.label}</div>
                <div style={{ fontSize: 12, color: R.charcoalLight }}>{item.desc}</div>
              </div>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M4 7H10M10 7L7 4M10 7L7 10" stroke={R.charcoalLight} strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function DashboardScreen({ onNav }: { onNav: (s: Screen) => void }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', background: R.ivory }}>
      <div style={{ position: 'relative', height: 160, overflow: 'hidden', flexShrink: 0 }}>
        <img src={unsplash(IMG.fog, 390, 320)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(46,31,53,0.2) 0%, rgba(250,247,242,1) 100%)' }} />
        <div style={{ position: 'absolute', bottom: 16, left: 24 }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, color: R.charcoal, fontWeight: 400 }}>Your Journey</div>
          <div style={{ fontSize: 13, color: R.charcoalLight }}>July 2026</div>
        </div>
      </div>

      <div style={{ padding: '0 24px 16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Monthly report */}
        <div style={{ borderRadius: 24, background: R.white, border: `1px solid ${R.border}`, padding: '20px', boxShadow: '0 4px 20px rgba(110,90,115,0.07)' }}>
          <div style={{ fontSize: 11, color: R.charcoalLight, fontWeight: 600, letterSpacing: '0.08em', marginBottom: 14 }}>MONTHLY REPORT CARD</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            {[
              { label: 'Matches', value: '12', change: '+3 this week' },
              { label: 'Conversations', value: '5', change: '+2 this week' },
              { label: 'Video Dates', value: '2', change: 'First one!' },
              { label: 'Aura Score', value: 'A', change: '↑ Rising' },
            ].map(stat => (
              <div key={stat.label} style={{ padding: '14px', borderRadius: 18, background: R.mist, border: `1px solid ${R.border}` }}>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, color: R.charcoal, fontWeight: 400 }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: R.charcoalLight, marginBottom: 2 }}>{stat.label}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: R.plum }}>{stat.change}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: '12px', borderRadius: 16, background: R.mauvePale, border: `1px solid ${R.mauve}30` }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <StarFourIcon color={R.plum} size={12} />
              <p style={{ fontSize: 13, color: R.charcoalMid, lineHeight: 1.6 }}>
                You're showing beautiful intentionality this month. Your conversation depth is up 23% — keep being authentically you.
              </p>
            </div>
          </div>
        </div>

        {/* Milestones */}
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, color: R.charcoal, fontWeight: 400 }}>Milestones</div>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: 13, top: 0, bottom: 0, width: 2, background: `linear-gradient(to bottom, ${R.plum}, ${R.border})` }} />
          {[
            { emoji: '🌸', label: 'Joined Rora', date: 'June 12, 2026', done: true },
            { emoji: '✅', label: 'Identity Verified', date: 'June 12, 2026', done: true },
            { emoji: '💜', label: 'First Match', date: 'June 14, 2026', done: true },
            { emoji: '💬', label: 'First Message Sent', date: 'June 15, 2026', done: true },
            { emoji: '📹', label: 'First Video Date', date: 'June 24, 2026', done: true },
            { emoji: '☕', label: 'First Real Date', date: 'Coming up…', done: false },
          ].map((m) => (
            <div key={m.label} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 16, paddingLeft: 2 }}>
              <div style={{ width: 24, height: 24, borderRadius: 12, background: m.done ? `linear-gradient(135deg, ${R.plum}, ${R.plumDark})` : R.white, border: `2px solid ${m.done ? R.plum : R.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, flexShrink: 0 }}>
                {m.done ? <CheckIcon color="white" size={12} /> : <span style={{ fontSize: 10 }}>{m.emoji}</span>}
              </div>
              <div style={{ paddingTop: 2 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: m.done ? R.charcoal : R.charcoalLight }}>{m.label}</div>
                <div style={{ fontSize: 12, color: R.charcoalLight }}>{m.date}</div>
              </div>
            </div>
          ))}
        </div>

        {/* AI Coaching */}
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, color: R.charcoal, fontWeight: 400 }}>Aura Coaching</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { title: 'Opening Messages', status: 'Complete', score: 92 },
            { title: 'Showing Vulnerability', status: 'In Progress', score: 74 },
            { title: 'Setting Healthy Boundaries', status: 'Not Started', score: 0 },
          ].map(c => (
            <div key={c.title} style={{ padding: '14px 16px', borderRadius: 18, background: R.white, border: `1px solid ${R.border}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: R.charcoal }}>{c.title}</span>
                <Tag label={c.status} color={c.status === 'Complete' ? 'sage' : c.status === 'In Progress' ? 'champagne' : 'plum'} />
              </div>
              {c.score > 0 && (
                <div style={{ height: 4, borderRadius: 2, background: R.border }}>
                  <div style={{ width: `${c.score}%`, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${R.plum}, ${R.mauve})` }} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProfileScreen({ onNav }: { onNav: (s: Screen) => void }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', background: R.ivory }}>
      <div style={{ position: 'relative', height: 220, flexShrink: 0, overflow: 'hidden' }}>
        <img src={unsplash(IMG.lavender, 390, 440)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(46,31,53,0.25) 0%, rgba(250,247,242,1) 85%)' }} />
        <Atmosphere dark={false} count={6} />
        <div style={{ position: 'absolute', bottom: 0, left: 24, right: 24, display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <div style={{ width: 88, height: 88, borderRadius: 28, overflow: 'hidden', border: '3px solid white', background: R.mauvePale, flexShrink: 0 }}>
            <img src={unsplash(IMG.woman, 176, 176)} alt="Priya" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ paddingBottom: 10 }}>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, color: R.charcoal, fontWeight: 400 }}>Priya Sharma</div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4 }}>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '3px 8px', borderRadius: 8, background: R.mauvePale }}>
                <ShieldIcon color={R.plum} size={14} />
                <span style={{ fontSize: 11, fontWeight: 600, color: R.plum }}>Verified</span>
              </div>
              <Tag label="✦ Premium" color="champagne" />
            </div>
          </div>
        </div>
        <button onClick={() => onNav('premium')} style={{ position: 'absolute', top: 56, right: 20, padding: '8px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)', border: 'none', fontSize: 13, fontWeight: 600, color: R.plumDark, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>✦ Upgrade</button>
      </div>

      <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Living DNA rings */}
        <div style={{ borderRadius: 22, background: R.white, border: `1px solid ${R.border}`, padding: '20px' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: R.charcoal, marginBottom: 16 }}>Relationship DNA</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            {['INFJ', 'Secure Attachment', 'Quality Time', 'Marriage-minded'].map(t => (
              <Tag key={t} label={t} color={t === 'Secure Attachment' ? 'sage' : t === 'Quality Time' ? 'champagne' : 'plum'} />
            ))}
          </div>
          <RelationshipDNA traits={[
            { label: 'Emotional Intelligence', value: 91, color: R.plum },
            { label: 'Values Alignment', value: 88, color: R.mauve },
            { label: 'Communication Style', value: 79, color: R.champagne },
          ]} />
        </div>

        <div style={{ borderRadius: 22, background: R.sagePale, border: `1px solid ${R.sage}30`, padding: '16px' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: R.charcoal, marginBottom: 10 }}>🌿 Green Flags</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['Emotionally available', 'Long-term friendships', 'Values therapy', 'Career stable', 'Family-oriented'].map(f => <Tag key={f} label={f} color="sage" />)}
          </div>
        </div>

        <div style={{ borderRadius: 22, background: R.champagnePale, border: `1px solid ${R.champagne}50`, padding: '16px' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: R.charcoal, marginBottom: 10 }}>🌱 Growth Areas</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {['Vulnerability in early dating', 'Communicating needs directly'].map(f => <Tag key={f} label={f} color="champagne" />)}
          </div>
        </div>

        <div style={{ borderRadius: 22, background: R.white, border: `1px solid ${R.border}`, overflow: 'hidden' }}>
          {[
            { label: 'Edit Profile', icon: '✏️' },
            { label: 'Notification Preferences', icon: '🔔' },
            { label: 'Privacy Settings', icon: '🔒' },
            { label: 'Subscription', icon: '✦', action: () => onNav('premium') },
            { label: 'Sign Out', icon: '🌙', danger: true },
          ].map((item, i) => (
            <button key={item.label} onClick={item.action} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 12,
              padding: '15px 16px', background: 'none', border: 'none',
              borderBottom: i < 4 ? `1px solid ${R.borderSoft}` : 'none',
              cursor: 'pointer', textAlign: 'left',
            }}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              <span style={{ flex: 1, fontSize: 15, color: item.danger ? '#8B4A4A' : R.charcoal, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{item.label}</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M4 7H10M10 7L7 4M10 7L7 10" stroke={R.charcoalLight} strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function PremiumScreen({ onNav }: { onNav: (s: Screen) => void }) {
  const [plan, setPlan] = useState<'monthly' | 'annual'>('annual')
  const features = [
    { emoji: '💍', label: 'Marriage Mode', desc: 'Prioritize marriage-ready connections' },
    { emoji: '✨', label: 'Aura Coaching', desc: 'Personal AI relationship coach, always on' },
    { emoji: '📋', label: 'Reference Checks', desc: "Verify your match's personal references" },
    { emoji: '📊', label: 'Enhanced Reports', desc: 'Full compatibility deep-dives' },
    { emoji: '🎩', label: 'Concierge Dates', desc: 'Curated date plans & reservations' },
    { emoji: '📸', label: 'Instant Photo Reveal', desc: 'Skip the 3-message reveal wait' },
    { emoji: '🔍', label: 'Advanced Filters', desc: 'Filter by attachment style, values & more' },
    { emoji: '🌸', label: 'Premium Atmospheres', desc: 'Exclusive seasonal ambient themes' },
  ]
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
      {/* Dark hero */}
      <div style={{ position: 'relative', padding: '28px 28px 36px', overflow: 'hidden', background: `linear-gradient(160deg, ${R.plumDeep}, #1A1020)` }}>
        <img src={unsplash(IMG.moonLake, 390, 400)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25 }} />
        <Atmosphere dark count={16} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <button onClick={() => onNav('profile')} style={{ background: 'none', border: 'none', cursor: 'pointer', marginBottom: 20, display: 'flex' }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M11 4L6 9L11 14" stroke="rgba(250,247,242,0.6)" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 100, background: 'rgba(216,195,165,0.15)', border: '1px solid rgba(216,195,165,0.3)', marginBottom: 16 }}>
            <StarFourIcon color={R.champagne} size={11} />
            <span style={{ fontSize: 12, color: R.champagneLight, fontWeight: 600, letterSpacing: '0.06em' }}>RORA PREMIUM</span>
          </div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 34, color: R.ivory, fontWeight: 300, lineHeight: 1.2, marginBottom: 10 }}>
            Find love with<br />deeper intention.
          </div>
          <p style={{ fontSize: 14, color: 'rgba(250,247,242,0.55)', lineHeight: 1.7 }}>
            Unlock every tool designed to help you build a truly lasting relationship.
          </p>
        </div>
      </div>

      <div style={{ padding: '24px 24px', display: 'flex', flexDirection: 'column', gap: 16, background: R.ivory }}>
        {/* Toggle */}
        <div style={{ display: 'flex', gap: 6, padding: 4, background: R.border, borderRadius: 18 }}>
          {(['monthly', 'annual'] as const).map(p => (
            <AuraButton key={p} onClick={() => setPlan(p)} style={{
              flex: 1, padding: '11px', borderRadius: 14,
              background: plan === p ? R.white : 'transparent', border: 'none', cursor: 'pointer',
              fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 600,
              color: plan === p ? R.charcoal : R.charcoalLight,
              boxShadow: plan === p ? '0 2px 8px rgba(110,90,115,0.1)' : 'none',
              transition: 'all 0.25s ease',
            }}>
              {p === 'monthly' ? 'Monthly' : <>Annual <span style={{ fontSize: 11, color: R.plum }}>Save 40%</span></>}
            </AuraButton>
          ))}
        </div>

        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 48, color: R.charcoal, fontWeight: 300 }}>
            {plan === 'monthly' ? '$39' : '$23'}
            <span style={{ fontSize: 20, color: R.charcoalLight }}> / mo</span>
          </div>
          {plan === 'annual' && <div style={{ fontSize: 13, color: R.charcoalLight }}>Billed annually · $276/yr</div>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {features.map(f => (
            <div key={f.label} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '14px 16px', borderRadius: 18, background: R.white, border: `1px solid ${R.border}` }}>
              <span style={{ fontSize: 20 }}>{f.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: R.charcoal }}>{f.label}</div>
                <div style={{ fontSize: 12, color: R.charcoalLight }}>{f.desc}</div>
              </div>
              <CheckIcon color={R.plum} />
            </div>
          ))}
        </div>

        <Btn label={`Begin Premium — ${plan === 'monthly' ? '$39/mo' : '$276/yr'}`} onClick={() => onNav('profile')} variant="primary" />
        <p style={{ fontSize: 12, color: R.charcoalLight, textAlign: 'center', lineHeight: 1.7 }}>
          7-day free trial. Cancel anytime. No hidden fees. Only beauty.
        </p>
      </div>
    </div>
  )
}

// ─── App shell ────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<Screen>('splash')
  const [activeTab, setActiveTab] = useState<Screen>('home')

  const go = useCallback((s: Screen) => {
    setScreen(s)
    if (['home', 'match', 'messaging', 'dashboard', 'profile'].includes(s)) setActiveTab(s)
  }, [])

  const mainScreens: Screen[] = ['home', 'match', 'match-detail', 'messaging', 'video-date', 'concierge', 'safety', 'dashboard', 'profile', 'premium']
  const showNav = mainScreens.includes(screen) && !['video-date', 'premium', 'concierge', 'safety', 'match-detail'].includes(screen)

  const frameBg = ['splash', 'login'].includes(screen) ? R.plumDeep :
    ['onboard-welcome', 'onboard-complete'].includes(screen) ? R.plumDeep : R.ivory

  return (
    <MobileFrame bg={frameBg}>
      {screen === 'splash'               && <SplashScreen onNext={() => go('login')} />}
      {screen === 'login'                && <LoginScreen onNext={() => go('twofa')} onSignup={() => go('signup')} onForgot={() => go('forgot')} />}
      {screen === 'signup'               && <SignupScreen onNext={() => go('twofa')} onBack={() => go('login')} />}
      {screen === 'forgot'               && <ForgotScreen onBack={() => go('login')} />}
      {screen === 'twofa'                && <TwoFAScreen onNext={() => go('verify')} />}
      {screen === 'verify'               && <VerifyScreen onNext={() => go('onboard-welcome')} />}
      {screen === 'onboard-welcome'      && <OnboardWelcome onNext={() => go('onboard-goals')} />}
      {screen === 'onboard-goals'        && <OnboardGoals onNext={() => go('onboard-personality')} onBack={() => go('onboard-welcome')} />}
      {screen === 'onboard-personality'  && <OnboardPersonality onNext={() => go('onboard-love')} onBack={() => go('onboard-goals')} />}
      {screen === 'onboard-love'         && <OnboardLove onNext={() => go('onboard-attachment')} onBack={() => go('onboard-personality')} />}
      {screen === 'onboard-attachment'   && <OnboardAttachment onNext={() => go('onboard-dealbreakers')} onBack={() => go('onboard-love')} />}
      {screen === 'onboard-dealbreakers' && <OnboardDealbreakers onNext={() => go('onboard-timeline')} onBack={() => go('onboard-attachment')} />}
      {screen === 'onboard-timeline'     && <OnboardTimeline onNext={() => go('onboard-values')} onBack={() => go('onboard-dealbreakers')} />}
      {screen === 'onboard-values'       && <OnboardValues onNext={() => go('onboard-complete')} onBack={() => go('onboard-timeline')} />}
      {screen === 'onboard-complete'     && <OnboardComplete onNext={() => go('home')} />}
      {screen === 'home'                 && <HomeScreen onNav={go} />}
      {screen === 'match'                && <MatchScreen onNav={go} />}
      {screen === 'match-detail'         && <MatchDetail onNav={go} />}
      {screen === 'messaging'            && <MessagingScreen onNav={go} />}
      {screen === 'video-date'           && <VideoDateScreen onNav={go} />}
      {screen === 'concierge'            && <ConciergeScreen onNav={go} />}
      {screen === 'safety'               && <SafetyCenterScreen onNav={go} />}
      {screen === 'dashboard'            && <DashboardScreen onNav={go} />}
      {screen === 'profile'              && <ProfileScreen onNav={go} />}
      {screen === 'premium'              && <PremiumScreen onNav={go} />}

      {showNav && <NavBar active={activeTab} onNav={s => { setActiveTab(s); go(s) }} />}
    </MobileFrame>
  )
}
