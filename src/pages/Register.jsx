import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Mic, ArrowRight, Eye, EyeOff, Sparkles, Check, X, Zap, ShieldCheck, Clock, Cpu } from 'lucide-react'

/* ── SEO INJECTION ─────────────────────────────────────────── */
function useSEO({ title, description }) {
  useEffect(() => {
    document.title = title
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.appendChild(meta)
    }
    meta.content = description
    let ogTitle = document.querySelector('meta[property="og:title"]')
    if (!ogTitle) {
      ogTitle = document.createElement('meta')
      ogTitle.setAttribute('property', 'og:title')
      document.head.appendChild(ogTitle)
    }
    ogTitle.content = title
  }, [title, description])
}

export default function Register() {
  useSEO({
    title: 'Create Free Account — SonusCore | AI Meeting Assistant',
    description: 'Join SonusCore for free. Get AI-powered meeting transcripts, summaries, and insights. No credit card required.',
  })

  const { register, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [focused, setFocused] = useState(null)
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, message: '' })
  const [passwordsMatch, setPasswordsMatch] = useState(true)
  const [acceptTerms, setAcceptTerms] = useState(false)

  const checkPasswordStrength = (password) => {
    let score = 0
    let message = ''

    if (password.length === 0) {
      setPasswordStrength({ score: 0, message: '' })
      return
    }

    if (password.length >= 8) score++
    if (password.length >= 12) score++
    if (/[A-Z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++

    if (score <= 2) message = 'Weak'
    else if (score <= 4) message = 'Good'
    else message = 'Strong'

    setPasswordStrength({ score, message })
  }

  useEffect(() => {
    if (form.password_confirmation) {
      setPasswordsMatch(form.password === form.password_confirmation)
    } else {
      setPasswordsMatch(true)
    }
  }, [form.password, form.password_confirmation])

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value
    setForm({ ...form, password: newPassword })
    checkPasswordStrength(newPassword)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.password_confirmation) {
      setError('Passwords do not match')
      return
    }

    if (!acceptTerms) {
      setError('Please accept the Terms of Service')
      return
    }

    const res = await register(form.name, form.email, form.password, form.password_confirmation)
    if (res.success) navigate('/dashboard')
    else setError(res.message || 'Registration failed. Please try again.')
  }

  return (
    <>
      <style>{CSS}</style>
      <div style={s.page}>
        <div style={s.bgGradient} />
        <div style={s.gridPattern} />
        <div style={s.particle1} />
        <div style={s.particle2} />
        <div style={s.particle3} />

        <div style={s.container}>
          <div style={s.brandPanel}>
            <div style={s.brandMark}>
              <Cpu size={28} strokeWidth={1.5} />
            </div>
            <div style={s.brandName}>Sonus<span style={{ color: '#2563eb' }}>Core</span></div>
            <div style={s.brandTagline}>AI Meeting Intelligence</div>

            <div style={s.pricingCard}>
              <div style={s.pricingBadge}>FREE</div>
              <div style={s.pricingPrice}>
                {/* $0<span style={s.pricingPeriod}>/month</span> */}
              </div>
              <div style={s.pricingFeatures}>
                <div style={s.pricingFeature}>
                  <Check size={14} color="#10b981" />
                  <span>Unlimited meeting recordings</span>
                </div>
                <div style={s.pricingFeature}>
                  <Check size={14} color="#10b981" />
                  <span>AI-powered transcripts</span>
                </div>
                <div style={s.pricingFeature}>
                  <Check size={14} color="#10b981" />
                  <span>Smart summaries & insights</span>
                </div>
                <div style={s.pricingFeature}>
                  <Check size={14} color="#10b981" />
                  <span>Export to PDF/Text</span>
                </div>
                <div style={s.pricingFeature}>
                  <Check size={14} color="#10b981" />
                  <span>30-day history</span>
                </div>
              </div>
            </div>
          </div>

          <div style={s.card}>
            <div style={s.logo}>
              <div style={s.logoIcon}>
                <Cpu size={16} color="#fff" strokeWidth={1.8} />
              </div>
              <span style={s.logoText}>Create your account</span>
            </div>

            <h2 style={s.title}>Get started free</h2>
            <p style={s.sub}>No credit card required · Cancel anytime</p>

            {error && (
              <div style={s.error} role="alert">
                <span style={s.errorDot} />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={s.form} noValidate>
              <div style={s.field}>
                <label style={s.label}>Full name</label>
                <input
                  style={{
                    ...s.input,
                    borderColor: focused === 'name' ? '#2563eb' : '#e2e8f0',
                  }}
                  type="text"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  onFocus={() => setFocused('name')}
                  onBlur={() => setFocused(null)}
                  required
                  autoComplete="name"
                />
              </div>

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
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  required
                  autoComplete="email"
                />
              </div>

              <div style={s.row}>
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
                      placeholder="Create password"
                      value={form.password}
                      onChange={handlePasswordChange}
                      onFocus={() => setFocused('password')}
                      onBlur={() => setFocused(null)}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      style={s.passwordToggle}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {form.password && (
                    <div style={s.passwordStrength}>
                      <div style={s.strengthBar}>
                        <div style={{
                          ...s.strengthFill,
                          width: `${(passwordStrength.score / 6) * 100}%`,
                          background: passwordStrength.score <= 2 ? '#ef4444' : passwordStrength.score <= 4 ? '#f59e0b' : '#10b981',
                        }} />
                      </div>
                      <span style={{
                        ...s.strengthText,
                        color: passwordStrength.score <= 2 ? '#ef4444' : passwordStrength.score <= 4 ? '#f59e0b' : '#10b981',
                      }}>
                        {passwordStrength.message}
                      </span>
                    </div>
                  )}
                </div>

                <div style={s.field}>
                  <label style={s.label}>Confirm password</label>
                  <div style={s.passwordWrapper}>
                    <input
                      style={{
                        ...s.input,
                        ...s.passwordInput,
                        borderColor: !passwordsMatch ? '#ef4444' : (focused === 'confirm' ? '#2563eb' : '#e2e8f0'),
                      }}
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm password"
                      value={form.password_confirmation}
                      onChange={e => setForm({ ...form, password_confirmation: e.target.value })}
                      onFocus={() => setFocused('confirm')}
                      onBlur={() => setFocused(null)}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      style={s.passwordToggle}
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {form.password_confirmation && !passwordsMatch && (
                    <div style={s.matchError}>
                      <X size={12} />
                      Passwords don't match
                    </div>
                  )}
                  {form.password_confirmation && passwordsMatch && form.password && (
                    <div style={s.matchSuccess}>
                      <Check size={12} />
                      Passwords match
                    </div>
                  )}
                </div>
              </div>

              <label style={s.termsCheckbox}>
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={e => setAcceptTerms(e.target.checked)}
                  style={s.checkbox}
                />
                <span style={s.termsText}>
                  I agree to the <Link to="/terms" style={s.termsLink}>Terms of Service</Link> and{' '}
                  <Link to="/privacy" style={s.termsLink}>Privacy Policy</Link>
                </span>
              </label>

              <button
                type="submit"
                style={{ ...s.btn, opacity: loading ? 0.7 : 1 }}
                disabled={loading}
              >
                {loading ? (
                  <><span className="spin-ring" style={{ borderTopColor: '#fff' }} /> Creating account...</>
                ) : (
                  <>Create free account <ArrowRight size={16} /></>
                )}
              </button>
            </form>

            <div style={s.divider}>
              <span>Already have an account?</span>
            </div>

            <Link to="/login" style={s.loginLink}>
              Sign in instead
            </Link>

            <div style={s.securityNote}>
              <ShieldCheck size={12} color="#64748b" />
              <span>Your data is encrypted and secure</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700;14..32,800&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #f8fafc; font-family: 'Inter', sans-serif; }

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
    display: inline-block; width: 14px; height: 14px;
    border: 2px solid rgba(255,255,255,0.25);
    border-top-color: #fff; border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }
  input:focus { outline: none; }
`

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', fontFamily: "'Inter', sans-serif", padding: '20px', background: '#f8fafc' },
  bgGradient: { position: 'absolute', inset: 0, background: 'radial-gradient(circle at 20% 30%, rgba(37,99,235,0.05), transparent 50%), radial-gradient(circle at 80% 70%, rgba(139,92,246,0.03), transparent 50%)', pointerEvents: 'none' },
  gridPattern: { position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)', backgroundSize: '48px 48px', opacity: 0.3, pointerEvents: 'none' },
  particle1: { position: 'absolute', top: '15%', left: '10%', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(37,99,235,0.1)', filter: 'blur(70px)', animation: 'float 12s ease-in-out infinite', pointerEvents: 'none' },
  particle2: { position: 'absolute', bottom: '10%', right: '5%', width: '250px', height: '250px', borderRadius: '50%', background: 'rgba(139,92,246,0.08)', filter: 'blur(60px)', animation: 'float 15s ease-in-out infinite reverse', pointerEvents: 'none' },
  particle3: { position: 'absolute', top: '40%', right: '20%', width: '180px', height: '180px', borderRadius: '50%', background: 'rgba(16,185,129,0.04)', filter: 'blur(50px)', animation: 'pulse 8s ease-in-out infinite', pointerEvents: 'none' },
  container: { display: 'flex', maxWidth: '1200px', width: '100%', zIndex: 10, gap: '28px' },
  brandPanel: { flex: 1.2, background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', padding: '40px 32px', display: 'flex', flexDirection: 'column', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
  brandMark: { width: '56px', height: '56px', background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', boxShadow: '0 4px 12px rgba(37,99,235,0.25)' },
  brandName: { fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em', color: '#0f172a', marginBottom: '6px' },
  brandTagline: { fontSize: '13px', color: '#64748b', marginBottom: '28px' },
  pricingCard: { background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', textAlign: 'center' },
  pricingBadge: { display: 'inline-block', background: '#ecfdf5', color: '#059669', fontSize: '11px', fontWeight: 600, padding: '4px 12px', borderRadius: '20px', marginBottom: '16px' },
  pricingPrice: { fontSize: '36px', fontWeight: 700, color: '#0f172a', marginBottom: '16px' },
  pricingPeriod: { fontSize: '13px', fontWeight: 400, color: '#64748b' },
  pricingFeatures: { display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'left' },
  pricingFeature: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' },
  card: { flex: 1, background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', padding: '36px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' },
  logoIcon: { width: '34px', height: '34px', background: 'linear-gradient(135deg, #f59e0b, #d97706)', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: '15px', fontWeight: 600, color: '#0f172a' },
  title: { fontSize: '22px', fontWeight: 700, letterSpacing: '-0.01em', marginBottom: '6px', color: '#0f172a' },
  sub: { fontSize: '12px', color: '#64748b', marginBottom: '24px' },
  error: { display: 'flex', alignItems: 'center', gap: '10px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '10px 14px', marginBottom: '20px', fontSize: '12px', color: '#dc2626' },
  errorDot: { width: '6px', height: '6px', background: '#dc2626', borderRadius: '50%' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', fontWeight: 500, color: '#475569' },
  input: { background: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 14px', color: '#0f172a', fontSize: '13px', fontFamily: "'Inter', sans-serif", transition: 'border-color 0.2s' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
  passwordWrapper: { position: 'relative' },
  passwordInput: { paddingRight: '38px', width: '100%' },
  passwordToggle: { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' },
  passwordStrength: { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' },
  strengthBar: { flex: 1, height: '3px', background: '#e2e8f0', borderRadius: '2px', overflow: 'hidden' },
  strengthFill: { height: '100%', transition: 'width 0.3s ease' },
  strengthText: { fontSize: '10px', fontWeight: 500 },
  matchError: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px', color: '#ef4444', marginTop: '4px' },
  matchSuccess: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px', color: '#10b981', marginTop: '4px' },
  termsCheckbox: { display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', marginTop: '4px' },
  checkbox: { width: '15px', height: '15px', accentColor: '#2563eb', marginTop: '2px', flexShrink: 0 },
  termsText: { fontSize: '11px', color: '#64748b', lineHeight: 1.4 },
  termsLink: { color: '#2563eb', textDecoration: 'none' },
  btn: { background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: 'white', border: 'none', borderRadius: '10px', padding: '11px 18px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px', transition: 'all 0.2s' },
  divider: { textAlign: 'center', margin: '24px 0 16px', fontSize: '11px', color: '#94a3b8' },
  loginLink: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', textDecoration: 'none', fontSize: '13px', fontWeight: 500, color: '#0f172a', transition: 'all 0.2s' },
  securityNote: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '20px', fontSize: '10px', color: '#94a3b8' },
}