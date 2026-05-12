import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Mic, Cpu, ShieldCheck, ArrowRight, Eye, EyeOff, Sparkles, Zap } from 'lucide-react'

/* ── SEO INJECTION ─────────────────────────────────────────── */
function useSEO({ title, description }) {
  useEffect(() => {
    document.title = title
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta) }
    meta.content = description
    let ogTitle = document.querySelector('meta[property="og:title"]')
    if (!ogTitle) { ogTitle = document.createElement('meta'); ogTitle.setAttribute('property','og:title'); document.head.appendChild(ogTitle) }
    ogTitle.content = title
  }, [title, description])
}

export default function Login() {
  useSEO({
    title: 'Sign In — SonusCore | AI Meeting Assistant',
    description: 'Sign in to SonusCore — the AI-powered meeting assistant that transcribes, summarizes, and analyzes your conversations.',
  })

  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [focused, setFocused] = useState(null)

  const handle = async (e) => {
    e.preventDefault()
    setError('')
    const res = await login(form.email, form.password)
    if (res.success) navigate('/dashboard')
    else setError(res.message || 'Invalid email or password')
  }

  return (
    <>
      <style>{CSS}</style>
      <div style={s.page}>
        {/* Animated background */}
        <div style={s.bgGradient} />
        <div style={s.gridPattern} />
        <div style={s.particle1} />
        <div style={s.particle2} />
        <div style={s.particle3} />

        <div style={s.container}>
          {/* Left side - Brand panel */}
          <div style={s.brandPanel}>
            <div style={s.brandMark}>
              <Cpu size={20} color="#fff" strokeWidth={1.8} />
            </div>
            <div style={s.brandName}>Sonus<span style={{ color: '#2563eb' }}>Core</span></div>
            <div style={s.brandTagline}>AI Meeting Intelligence</div>
            
            <div style={s.featureHighlights}>
              <div style={s.featureHighlight}>
                <Zap size={14} color="#2563eb" />
                <span>Free for personal use</span>
              </div>
              <div style={s.featureHighlight}>
                <ShieldCheck size={14} color="#10b981" />
                <span>Privacy-first encryption</span>
              </div>
              <div style={s.featureHighlight}>
                <Sparkles size={14} color="#f59e0b" />
                <span>Powered by AI</span>
              </div>
            </div>

            <div style={s.testimonial}>
              <div style={s.testimonialText}>
                "SonusCore saves me hours every week. I never miss important details from meetings anymore."
              </div>
              <div style={s.testimonialAuthor}>
                <strong>Alex Rivera</strong> — Product Manager
              </div>
            </div>
          </div>

          {/* Right side - Login form */}
          <div style={s.card}>
            <div style={s.logo}>
              <div style={s.logoIcon}>
                <Cpu size={20} color="#fff" strokeWidth={1.8} />
              </div>
              <span style={s.logoText}>SonusCore</span>
            </div>

            <h2 style={s.title}>Welcome back</h2>
            <p style={s.sub}>Sign in to access your meetings and insights</p>

            {error && (
              <div style={s.error} role="alert">
                <span style={s.errorDot} />
                {error}
              </div>
            )}

            <form onSubmit={handle} style={s.form} noValidate>
              <div style={s.field}>
                <label style={s.label}>Email</label>
                <input
                  style={{
                    ...s.input,
                    borderColor: focused === 'email' ? '#2563eb' : '#e2e8f0',
                  }}
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  required
                  autoComplete="email"
                />
              </div>

              <div style={s.field}>
                <label style={s.label}>Password</label>
                <div style={s.passwordWrapper}>
                  <input
                    style={{
                      ...s.input,
                      ...s.passwordInput,
                      borderColor: focused === 'password' ? '#2563eb' : '#e2e8f0',
                    }}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    style={s.passwordToggle}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div style={s.options}>
                <label style={s.remember}>
                  <input type="checkbox" style={s.checkbox} />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" style={s.forgotLink}>
                  Forgot password?
                </Link>
              </div>

              <button 
                type="submit" 
                style={{ ...s.btn, opacity: loading ? 0.7 : 1 }}
                disabled={loading}
              >
                {loading ? (
                  <><span className="spin-ring" style={{ borderTopColor: '#fff' }} /> Signing in...</>
                ) : (
                  <>Sign In <ArrowRight size={16} /></>
                )}
              </button>
            </form>

            <div style={s.divider}>
              <span>New to SonusCore?</span>
            </div>

            <Link to="/register" style={s.registerLink}>
              Create free account
              <Sparkles size={14} />
            </Link>

            <p style={s.legal}>
              By continuing, you agree to our{' '}
              <Link to="/terms" style={s.legalLink}>Terms</Link> and{' '}
              <Link to="/privacy" style={s.legalLink}>Privacy Policy</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

/* ── STYLES ────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700;14..32,800&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    background: #f8fafc;
    font-family: 'Inter', sans-serif;
  }

  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes float {
    0% { transform: translateY(0px) translateX(0px); opacity: 0.4; }
    50% { transform: translateY(-20px) translateX(10px); opacity: 0.7; }
    100% { transform: translateY(0px) translateX(0px); opacity: 0.4; }
  }
  @keyframes pulse {
    0% { opacity: 0.5; transform: scale(1); }
    100% { opacity: 0.1; transform: scale(1.5); }
  }

  .spin-ring {
    display: inline-block;
    width: 14px;
    height: 14px;
    border: 2px solid rgba(255,255,255,0.25);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  input:focus { outline: none; }
`

const s = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: "'Inter', sans-serif",
    padding: '20px',
    background: '#f8fafc',
  },
  bgGradient: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(circle at 20% 30%, rgba(37,99,235,0.05), transparent 50%), radial-gradient(circle at 80% 70%, rgba(139,92,246,0.03), transparent 50%)',
    pointerEvents: 'none',
  },
  gridPattern: {
    position: 'absolute',
    inset: 0,
    backgroundImage: 'linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)',
    backgroundSize: '48px 48px',
    opacity: 0.3,
    pointerEvents: 'none',
  },
  particle1: {
    position: 'absolute',
    top: '15%',
    left: '10%',
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    background: 'rgba(37,99,235,0.1)',
    filter: 'blur(70px)',
    animation: 'float 12s ease-in-out infinite',
    pointerEvents: 'none',
  },
  particle2: {
    position: 'absolute',
    bottom: '10%',
    right: '5%',
    width: '250px',
    height: '250px',
    borderRadius: '50%',
    background: 'rgba(139,92,246,0.08)',
    filter: 'blur(60px)',
    animation: 'float 15s ease-in-out infinite reverse',
    pointerEvents: 'none',
  },
  particle3: {
    position: 'absolute',
    top: '40%',
    right: '20%',
    width: '180px',
    height: '180px',
    borderRadius: '50%',
    background: 'rgba(16,185,129,0.04)',
    filter: 'blur(50px)',
    animation: 'pulse 8s ease-in-out infinite',
    pointerEvents: 'none',
  },
  container: {
    display: 'flex',
    maxWidth: '1100px',
    width: '100%',
    zIndex: 10,
    gap: '28px',
  },
  brandPanel: {
    flex: 1.2,
    background: 'white',
    borderRadius: '24px',
    border: '1px solid #e2e8f0',
    padding: '48px 36px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  brandMark: {
    width: '56px',
    height: '56px',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '24px',
    boxShadow: '0 4px 12px rgba(37,99,235,0.25)',
  },
  brandName: {
    fontSize: '28px',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    color: '#0f172a',
    marginBottom: '6px',
  },
  brandTagline: {
    fontSize: '13px',
    color: '#64748b',
    marginBottom: '32px',
  },
  featureHighlights: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    marginBottom: '48px',
  },
  featureHighlight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '13px',
    color: '#334155',
  },
  testimonial: {
    marginTop: 'auto',
    padding: '20px',
    background: '#f8fafc',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
  },
  testimonialText: {
    fontSize: '13px',
    lineHeight: 1.5,
    color: '#475569',
    marginBottom: '10px',
    fontStyle: 'italic',
  },
  testimonialAuthor: {
    fontSize: '11px',
    color: '#94a3b8',
  },
  card: {
    flex: 1,
    background: 'white',
    borderRadius: '24px',
    border: '1px solid #e2e8f0',
    padding: '40px 36px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '28px',
  },
  logoIcon: {
    width: '34px',
    height: '34px',
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    borderRadius: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: '17px',
    fontWeight: 700,
    color: '#0f172a',
  },
  title: {
    fontSize: '24px',
    fontWeight: 700,
    letterSpacing: '-0.01em',
    marginBottom: '6px',
    color: '#0f172a',
  },
  sub: {
    fontSize: '13px',
    color: '#64748b',
    marginBottom: '28px',
  },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '10px',
    padding: '10px 14px',
    marginBottom: '20px',
    fontSize: '12px',
    color: '#dc2626',
  },
  errorDot: {
    width: '6px',
    height: '6px',
    background: '#dc2626',
    borderRadius: '50%',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '12px',
    fontWeight: 500,
    color: '#475569',
  },
  input: {
    background: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '10px 14px',
    color: '#0f172a',
    fontSize: '13px',
    fontFamily: "'Inter', sans-serif",
    transition: 'border-color 0.2s',
  },
  passwordWrapper: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: '38px',
    width: '100%',
  },
  passwordToggle: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'transparent',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
  },
  options: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '4px',
  },
  remember: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: '#64748b',
    cursor: 'pointer',
  },
  checkbox: {
    width: '15px',
    height: '15px',
    accentColor: '#2563eb',
    cursor: 'pointer',
  },
  forgotLink: {
    fontSize: '12px',
    color: '#2563eb',
    textDecoration: 'none',
    fontWeight: 500,
  },
  btn: {
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    padding: '11px 18px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginTop: '8px',
    transition: 'all 0.2s',
  },
  divider: {
    textAlign: 'center',
    margin: '28px 0 20px',
    position: 'relative',
    fontSize: '11px',
    color: '#94a3b8',
  },
  registerLink: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '10px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    textDecoration: 'none',
    fontSize: '13px',
    fontWeight: 500,
    color: '#0f172a',
    transition: 'all 0.2s',
  },
  legal: {
    textAlign: 'center',
    fontSize: '10px',
    color: '#94a3b8',
    marginTop: '20px',
  },
  legalLink: {
    color: '#64748b',
    textDecoration: 'none',
  },
}