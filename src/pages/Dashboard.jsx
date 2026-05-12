import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMeetings, uploadMeeting, deleteMeeting } from '../api/services'
import { useAuth } from '../context/AuthContext'
import {
  Mic, Upload, LogOut, Trash2, Clock,
  CheckCircle, XCircle, Loader, FileAudio,
  ChevronRight, BarChart2, FileText, Radio,
  Zap, Plus, Search, Bell,
  Settings, HelpCircle, Sparkles, ShieldCheck,
  Users, Calendar, Activity, Cpu, WifiOff, RefreshCw
} from 'lucide-react'

/* ── SEO META HELPER ────────────────────────────────────────── */
// Call once at mount to set document head for SEO
function useSEOMeta({ title, description, canonical }) {
  useEffect(() => {
    document.title = title
    let metaDesc = document.querySelector('meta[name="description"]')
    if (!metaDesc) { metaDesc = document.createElement('meta'); metaDesc.name = 'description'; document.head.appendChild(metaDesc) }
    metaDesc.content = description
    let ogTitle = document.querySelector('meta[property="og:title"]')
    if (!ogTitle) { ogTitle = document.createElement('meta'); ogTitle.setAttribute('property', 'og:title'); document.head.appendChild(ogTitle) }
    ogTitle.content = title
    let ogDesc = document.querySelector('meta[property="og:description"]')
    if (!ogDesc) { ogDesc = document.createElement('meta'); ogDesc.setAttribute('property', 'og:description'); document.head.appendChild(ogDesc) }
    ogDesc.content = description
    let link = document.querySelector('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link) }
    link.href = canonical || window.location.href
  }, [title, description, canonical])
}

/* ── STATUS CONFIGURATION — colorful tags ───────────────────── */
const STATUS = {
  pending:    { label: 'Queued',      color: '#b45309', bg: '#fef3c7', border: '#fcd34d' },
  processing: { label: 'Processing',  color: '#6d28d9', bg: '#ede9fe', border: '#c4b5fd' },
  completed:  { label: 'Complete',    color: '#065f46', bg: '#d1fae5', border: '#6ee7b7' },
  failed:     { label: 'Failed',      color: '#991b1b', bg: '#fee2e2', border: '#fca5a5' },
  recording:  { label: 'Recording',   color: '#9d174d', bg: '#fce7f3', border: '#f9a8d4' },
}

const StatusIcon = ({ status, size = 12 }) => {
  const p = { size, strokeWidth: 2.5 }
  if (status === 'completed')  return <CheckCircle {...p} />
  if (status === 'failed')     return <XCircle {...p} />
  if (status === 'recording')  return <Radio {...p} />
  if (status === 'processing') return <Loader {...p} style={{ animation: 'spin 1.4s linear infinite' }} />
  return <Clock {...p} />
}

/* ── DELETE CONFIRMATION MODAL ──────────────────────────────── */
function DeleteModal({ title, onConfirm, onCancel }) {
  return (
    <div style={s.modalOverlay} onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        <div style={s.modalIcon}><Trash2 size={22} color="#dc2626" /></div>
        <h2 id="delete-modal-title" style={s.modalTitle}>Delete meeting?</h2>
        <p style={s.modalDesc}>
          "<strong>{title}</strong>" will be permanently removed along with its transcript and summary.
        </p>
        <div style={s.modalActions}>
          <button style={s.modalCancel} onClick={onCancel}>Cancel</button>
          <button style={s.modalDelete} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  )
}

/* ── ERROR BANNER ───────────────────────────────────────────── */
function ErrorBanner({ message, onRetry, onDismiss }) {
  if (!message) return null
  return (
    <div style={s.errorBanner} role="alert" aria-live="assertive">
      <div style={s.errorBannerContent}>
        <XCircle size={17} color="#dc2626" />
        <span style={s.errorBannerText}>{message}</span>
      </div>
      <div style={s.errorBannerActions}>
        {onRetry && (
          <button onClick={onRetry} style={s.errorBannerRetry} aria-label="Retry loading">
            <RefreshCw size={13} /> Retry
          </button>
        )}
        <button onClick={onDismiss} style={s.errorBannerDismiss} aria-label="Dismiss error">
          Dismiss
        </button>
      </div>
    </div>
  )
}

/* ── MAIN DASHBOARD ─────────────────────────────────────────── */
export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [globalError, setGlobalError] = useState('')
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [search, setSearch] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  const fileRef = useRef()

  useSEOMeta({
    title: 'SonusCore Dashboard — AI Meeting Intelligence',
    description: 'Upload, transcribe, and analyze meetings with SonusCore. AI-powered transcription, summaries, and insights for enterprise teams.',
  })

  useEffect(() => {
    const on  = () => { setIsOffline(false); setGlobalError(''); fetchMeetings() }
    const off = () => { setIsOffline(true); setGlobalError('Network connection lost. Please check your internet.') }
    window.addEventListener('online',  on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  const fetchMeetings = async () => {
    if (isOffline) return
    try {
      const res = await getMeetings()
      setMeetings(res.data)
      setGlobalError('')
    } catch { setGlobalError('Failed to load meetings. Please refresh the page.') }
    finally { setLoading(false) }
  }

  useEffect(() => {
    fetchMeetings()
    const t = setInterval(() => { if (!isOffline) fetchMeetings() }, 5000)
    return () => clearInterval(t)
  }, [isOffline])

  const VALID_EXT  = ['.mp3', '.mp4', '.wav', '.m4a', '.webm', '.mkv', '.avi', '.mov']
  const MAX_SIZE   = 500 * 1024 * 1024

  const validateFile = (f) => {
    const ext = '.' + f.name.split('.').pop().toLowerCase()
    if (!VALID_EXT.includes(ext)) return 'Unsupported format. Accepted: MP3, MP4, WAV, M4A, WebM, MKV, AVI, MOV.'
    if (f.size > MAX_SIZE)        return 'File exceeds 500 MB limit. Please compress or choose a smaller file.'
    return null
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (isOffline) { setError('You are offline. Please check your connection.'); return }
    if (!file || !title.trim()) { setError('Please provide a title and select a file.'); return }
    const vErr = validateFile(file)
    if (vErr) { setError(vErr); return }

    setError(''); setUploading(true); setProgress(0)
    const fd = new FormData()
    fd.append('title', title)
    fd.append('audio', file)
    try {
      await uploadMeeting(fd, setProgress)
      setTitle(''); setFile(null); fetchMeetings(); setProgress(0)
    } catch (err) {
      const code = err.response?.status
      if (code === 413) setError('File too large. Maximum size is 500 MB.')
      else if (code === 415) setError('Unsupported media type. Check your file format.')
      else setError(err.response?.data?.message || 'Upload failed. Please try again.')
    } finally { setUploading(false) }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteMeeting(deleteTarget.id)
      setMeetings(m => m.filter(x => x.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch { setError('Failed to delete. Please try again.') }
  }

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (!f) return
    const vErr = validateFile(f)
    if (vErr) { setError(vErr); return }
    setFile(f)
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ''))
    setError('')
  }

  const filtered = meetings.filter(m => m.title.toLowerCase().includes(search.toLowerCase()))
  const stats = {
    total:      meetings.length,
    completed:  meetings.filter(m => m.status === 'completed').length,
    processing: meetings.filter(m => ['processing', 'pending', 'recording'].includes(m.status)).length,
    hours:      Math.round(meetings.reduce((a, m) => a + (m.duration || 0), 0) / 360) / 10,
  }
  const handleLogout = async () => { await logout(); navigate('/login') }

  return (
    <div style={s.root}>
      {deleteTarget && (
        <DeleteModal title={deleteTarget.title} onConfirm={confirmDelete} onCancel={() => setDeleteTarget(null)} />
      )}

      <ErrorBanner message={globalError} onRetry={() => { setLoading(true); setGlobalError(''); fetchMeetings() }} onDismiss={() => setGlobalError('')} />

      {isOffline && (
        <div style={s.offlineBanner} role="status" aria-live="polite">
          <WifiOff size={16} color="#92400e" />
          <span>You are offline. Some features may be unavailable.</span>
        </div>
      )}

      {/* ── SIDEBAR ─────────────────────────────────────────── */}
      <aside style={s.sidebar} aria-label="Main sidebar">
        <div style={s.brandSection}>
          <div style={s.brandMark} aria-hidden="true">
            <Cpu size={20} color="#fff" strokeWidth={1.8} />
          </div>
          <div>
            <div style={s.brandName}>SonusCore</div>
            <div style={s.brandTag}>AI INTELLIGENCE</div>
          </div>
        </div>

        <nav style={s.nav} aria-label="Primary navigation">
          <a href="#overview" style={s.navActive} aria-current="page">
            <BarChart2 size={16} /><span>Overview</span>
          </a>
          <a href="#meetings" style={s.navLink}>
            <FileText size={16} /><span>Meetings</span>
            {meetings.length > 0 && <span style={s.navBadge} aria-label={`${meetings.length} meetings`}>{meetings.length}</span>}
          </a>
          <a href="#team" style={s.navLink}><Users size={16} /><span>Team</span></a>
          <a href="#scheduler" style={s.navLink}><Calendar size={16} /><span>Scheduler</span></a>
          <a href="#analytics" style={s.navLink}><Activity size={16} /><span>Analytics</span></a>
        </nav>

        <div style={s.sidebarDivider} />

        <div style={s.sidebarFooter}>
          <div style={s.userSection}>
            <div style={s.userAvatar} aria-hidden="true">{user?.name?.[0]?.toUpperCase()}</div>
            <div style={s.userInfo}>
              <div style={s.userName}>{user?.name}</div>
              <div style={s.userRole}>Admin</div>
            </div>
          </div>
          <button style={s.logoutBtn} onClick={handleLogout} aria-label="Sign out of SonusCore" title="Sign out">
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* ── MAIN ────────────────────────────────────────────── */}
      <main style={s.main} id="main-content" aria-label="Dashboard content">

        {/* Top Bar */}
        <header style={s.topbar}>
          <div>
            <h1 style={s.pageTitle}>Meeting Intelligence Hub</h1>
            <p style={s.pageSub}>
              Welcome back, <strong>{user?.name?.split(' ')[0]}</strong> · AI-powered meeting analytics
            </p>
          </div>
          <div style={s.topbarActions}>
            <button style={s.iconBtn} aria-label="Help and support"><HelpCircle size={18} /></button>
            <button style={s.iconBtn} aria-label="App settings"><Settings size={18} /></button>
            <button style={s.iconBtn} aria-label="Notifications"><Bell size={18} /></button>
          </div>
        </header>

        {/* Extension Banner */}
        <div style={s.extensionBanner} role="complementary" aria-label="Chrome Extension promotion">
          <div style={s.extLeft}>
            <div style={s.extIcon} aria-hidden="true"><Sparkles size={17} color="#1d4ed8" /></div>
            <div>
              <p style={s.extTitle}>SonusCore Live Recorder</p>
              <p style={s.extSub}>Record Google Meet, Zoom & Teams directly in your browser</p>
            </div>
          </div>
          <button style={s.extBtn} onClick={() => alert('Install SonusCore Chrome Extension')} aria-label="Install SonusCore Chrome Extension">
            <Plus size={13} /> Install Extension
          </button>
        </div>

        {/* Stats */}
        <section style={s.statsGrid} aria-label="Meeting statistics overview" id="overview">
          {[
            { label: 'Total Meetings',    value: stats.total,      icon: <FileAudio size={18} />, accent: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
            { label: 'Processed',         value: stats.completed,  icon: <CheckCircle size={18} />, accent: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
            { label: 'In Progress',       value: stats.processing, icon: <Loader size={18} />,    accent: '#d97706', bg: '#fffbeb', border: '#fde68a' },
            { label: 'Hours Recorded',    value: stats.hours,      icon: <Clock size={18} />,     accent: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
          ].map((st, i) => (
            <article key={i} style={{ ...s.statCard, borderColor: st.border }} aria-label={`${st.label}: ${st.value}`}>
              <div style={{ ...s.statIcon, background: st.bg, color: st.accent }}>{st.icon}</div>
              <div>
                <div style={{ ...s.statVal, color: st.accent }}>{st.value}</div>
                <div style={s.statLbl}>{st.label}</div>
              </div>
            </article>
          ))}
        </section>

        {/* Upload Section */}
        <section style={s.card} aria-labelledby="upload-heading">
          <div style={s.cardHeader}>
            <div>
              <h2 id="upload-heading" style={s.cardTitle}><Upload size={17} /> Upload Meeting Recording</h2>
              <p style={s.cardDesc}>Supports MP3, MP4, WAV, M4A, WebM, MKV · Max 500 MB · AES-256 encrypted</p>
            </div>
            <span style={s.secureBadge} aria-label="Secure upload channel"><ShieldCheck size={12} /> Secure</span>
          </div>

          <form onSubmit={handleUpload} style={s.form} noValidate aria-label="Upload meeting recording">
            <div style={s.inputWrap}>
              <label htmlFor="meeting-title" style={s.label}>Meeting Title</label>
              <input
                id="meeting-title"
                style={s.input}
                placeholder="e.g., Q4 Strategy Review · Dec 15"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
                autoComplete="off"
                disabled={uploading || isOffline}
                aria-required="true"
                aria-describedby={error ? 'upload-error' : undefined}
              />
            </div>

            <div
              style={{
                ...s.dropZone,
                borderColor: dragOver ? '#2563eb' : file ? '#059669' : '#bfdbfe',
                background:  dragOver ? '#eff6ff' : file ? '#f0fdf4' : '#f8faff',
                opacity: uploading || isOffline ? 0.6 : 1,
                cursor: uploading || isOffline ? 'not-allowed' : 'pointer',
              }}
              onDragOver={e => { e.preventDefault(); if (!uploading && !isOffline) setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => !uploading && !isOffline && fileRef.current.click()}
              role="button"
              tabIndex={uploading || isOffline ? -1 : 0}
              aria-label="Drop audio or video file here, or click to browse"
              onKeyDown={e => e.key === 'Enter' && !uploading && !isOffline && fileRef.current.click()}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".mp3,.mp4,.wav,.m4a,.webm,.mkv,.avi,.mov"
                style={{ display: 'none' }}
                onChange={e => {
                  const f = e.target.files[0]; if (!f) return
                  const vErr = validateFile(f)
                  if (vErr) { setError(vErr); return }
                  setFile(f); if (!title) setTitle(f.name.replace(/\.[^.]+$/, '')); setError('')
                }}
                aria-hidden="true"
                disabled={uploading || isOffline}
              />
              {file ? (
                <div style={s.filePreview}>
                  <div style={s.fileIconBox}><FileAudio size={20} color="#059669" /></div>
                  <div style={{ flex: 1 }}>
                    <div style={s.fileName}>{file.name}</div>
                    <div style={s.fileSize}>{(file.size / 1024 / 1024).toFixed(2)} MB · Ready to upload</div>
                  </div>
                  <button style={s.fileClear} onClick={e => { e.stopPropagation(); setFile(null); setError('') }} aria-label="Remove selected file" disabled={uploading}>
                    <XCircle size={15} />
                  </button>
                </div>
              ) : (
                <div style={s.dropInner}>
                  <div style={s.dropIconRing}><Upload size={22} color="#2563eb" /></div>
                  <div style={s.dropTitle}>Drag & drop your file here</div>
                  <div style={s.dropHint}>or <span style={{ color: '#2563eb', fontWeight: 600 }}>browse from device</span></div>
                </div>
              )}
            </div>

            {uploading && (
              <div style={s.progressWrap} role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Upload progress: ${progress}%`}>
                <div style={s.progressTrack}>
                  <div style={{ ...s.progressFill, width: progress + '%' }} />
                </div>
                <div style={s.progressLabel}>
                  <span>Uploading &amp; processing…</span>
                  <strong style={{ color: '#2563eb' }}>{progress}%</strong>
                </div>
              </div>
            )}

            {error && (
              <div id="upload-error" style={s.errorBox} role="alert">
                <XCircle size={14} color="#dc2626" />
                <span>{error}</span>
                <button onClick={() => setError('')} style={s.errorDismiss} aria-label="Dismiss error">Dismiss</button>
              </div>
            )}

            <button
              type="submit"
              style={{ ...s.uploadBtn, opacity: uploading || isOffline ? 0.6 : 1 }}
              disabled={uploading || isOffline}
              aria-busy={uploading}
              aria-label={uploading ? 'Uploading file, please wait' : 'Upload and process meeting recording'}
            >
              {uploading
                ? <><span style={s.spinner} aria-hidden="true" /> Uploading…</>
                : <><Zap size={15} /> Upload &amp; Transcribe</>}
            </button>
          </form>
        </section>

        {/* Meetings Registry */}
        <section style={s.card} aria-labelledby="meetings-heading" id="meetings">
          <div style={s.cardHeader}>
            <div>
              <h2 id="meetings-heading" style={s.cardTitle}><FileText size={17} /> Meeting Registry</h2>
              <p style={s.cardDesc}>Transcripts, summaries, and AI-powered insights</p>
            </div>
            <div style={s.searchBox} role="search">
              <Search size={13} color="#6b7280" aria-hidden="true" />
              <label htmlFor="search-meetings" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>Search meetings</label>
              <input
                id="search-meetings"
                style={s.searchInput}
                placeholder="Search meetings…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                disabled={loading}
                aria-label="Search meetings"
              />
            </div>
          </div>

          {loading ? (
            <div style={s.skeletonWrap} aria-busy="true" aria-label="Loading meetings">
              {[1, 2, 3].map(i => <div key={i} style={s.skeleton} className="shimmer" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div style={s.emptyState} role="status">
              <div style={s.emptyIcon} aria-hidden="true"><Mic size={30} color="#93c5fd" /></div>
              <p style={s.emptyTitle}>{search ? 'No matching meetings found' : 'No meetings yet'}</p>
              <p style={s.emptyHint}>{search ? `No results for "${search}"` : 'Upload a recording or install the browser extension to begin.'}</p>
            </div>
          ) : (
            <ul style={s.meetingList} role="list" aria-label="Meeting list">
              {filtered.map(m => {
                const st = STATUS[m.status] || STATUS.pending
                const isProcessing = ['processing', 'pending'].includes(m.status)
                const isRecording  = m.status === 'recording'
                return (
                  <li key={m.id} style={s.meetingRow}>
                    <div style={{ ...s.meetingIconBox, background: m.source === 'live_recording' ? '#fce7f3' : '#eff6ff' }} aria-hidden="true">
                      {m.source === 'live_recording'
                        ? <Radio size={15} color="#db2777" />
                        : <FileAudio size={15} color="#2563eb" />}
                    </div>

                    <div style={s.meetingInfo}>
                      <h3 style={s.meetingTitle}>{m.title}</h3>
                      <div style={s.meetingMeta} aria-label="Meeting details">
                        <time dateTime={m.created_at}>{new Date(m.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</time>
                        {m.duration > 0 && <span>· {Math.round(m.duration / 60)} min</span>}
                        {m.file_size_mb && <span>· {m.file_size_mb} MB</span>}
                        {m.source === 'live_recording' && <span style={s.livePill} aria-label="Live recording">● Live</span>}
                      </div>

                      {isProcessing && (
                        <div style={s.progressMini} role="progressbar" aria-valuenow={m.progress || 0} aria-valuemin={0} aria-valuemax={100}>
                          <div style={s.progressMiniTrack}>
                            <div style={{ ...s.progressMiniFill, width: (m.progress || 0) + '%' }} />
                          </div>
                          <div style={s.progressMiniInfo}>
                            <span>{m.progress_message || 'Processing audio…'}</span>
                            <span>{m.progress || 0}%</span>
                          </div>
                        </div>
                      )}

                      {isRecording && (
                        <div style={s.recordingPulse} aria-label="Live recording in progress">
                          <span style={s.pulseDot} className="pulse-dot" aria-hidden="true" />
                          Live recording active
                        </div>
                      )}
                    </div>

                    <div style={s.meetingActions}>
                      {/* Colorful status tag */}
                      <span
                        style={{ ...s.statusPill, color: st.color, background: st.bg, borderColor: st.border }}
                        aria-label={`Status: ${st.label}`}
                      >
                        <StatusIcon status={m.status} />
                        {st.label}
                      </span>

                      {m.status === 'completed' && (
                        <button
                          style={s.viewBtn}
                          onClick={() => navigate(`/meetings/${m.id}`)}
                          aria-label={`View analysis for ${m.title}`}
                        >
                          View <ChevronRight size={12} />
                        </button>
                      )}

                      <button
                        style={s.deleteBtn}
                        onClick={() => setDeleteTarget(m)}
                        aria-label={`Delete meeting: ${m.title}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Footer */}
        <footer style={s.footer} aria-label="Site footer">
          <p style={s.footerContent}>
            <span>© 2024 SonusCore · AI Meeting Intelligence</span>
            <span style={s.dot}>·</span>
            <span>ISO 27001 · SOC 2 Type II</span>
            <span style={s.dot}>·</span>
            <span><ShieldCheck size={11} style={{ verticalAlign: 'middle' }} aria-hidden="true" /> AES-256 Encryption</span>
          </p>
        </footer>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        * { box-sizing: border-box; }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse-dot {
          0%   { opacity: 0.5; transform: scale(0.8); }
          100% { opacity: 1;   transform: scale(1.2); box-shadow: 0 0 6px #db2777; }
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .pulse-dot { animation: pulse-dot 1.1s infinite alternate ease-in-out; }
        .shimmer {
          background: linear-gradient(90deg, #e0e7ff 0%, #f0f5ff 50%, #e0e7ff 100%);
          background-size: 400px 100%;
          animation: shimmer 1.6s infinite;
        }
        a[style*="navLink"]:hover { background: #f0f5ff; color: #1d4ed8; }
        * { scrollbar-width: thin; scrollbar-color: #bfdbfe #f0f5ff; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: #f0f5ff; }
        ::-webkit-scrollbar-thumb { background: #93c5fd; border-radius: 99px; }
        input:focus { outline: 2px solid #2563eb; outline-offset: 1px; border-color: #2563eb !important; }
        button:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }
      `}</style>
    </div>
  )
}

/* ── STYLES: BLUE-WHITE THEME ───────────────────────────────── */
const s = {
  root: {
    display: 'flex', minHeight: '100vh',
    background: '#f0f5ff',
    color: '#1e293b',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },

  /* Sidebar */
  sidebar: {
    width: 248, flexShrink: 0,
    display: 'flex', flexDirection: 'column',
    background: '#fff',
    borderRight: '1px solid #dbeafe',
    padding: '24px 16px 20px',
    position: 'sticky', top: 0, height: '100vh',
    boxShadow: '1px 0 0 #eff6ff',
  },
  brandSection: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 },
  brandMark: {
    width: 36, height: 36, borderRadius: 10,
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 4px 10px rgba(37,99,235,0.3)',
  },
  brandName: { fontSize: 17, fontWeight: 700, color: '#1e293b', letterSpacing: '-0.02em' },
  brandTag:  { fontSize: 9,  fontWeight: 700, color: '#2563eb', letterSpacing: '0.08em', marginTop: 1 },
  nav:       { display: 'flex', flexDirection: 'column', gap: 2, flex: 1 },
  navActive: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
    borderRadius: 9, fontSize: 13, fontWeight: 600, color: '#1d4ed8',
    background: '#eff6ff', border: '1px solid #bfdbfe', textDecoration: 'none',
  },
  navLink: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
    borderRadius: 9, fontSize: 13, fontWeight: 500, color: '#64748b',
    textDecoration: 'none', transition: 'all 0.15s',
  },
  navBadge: {
    marginLeft: 'auto', background: '#dbeafe', color: '#1d4ed8',
    fontSize: 11, fontWeight: 600, padding: '2px 7px', borderRadius: 20,
  },
  sidebarDivider: { height: 1, background: '#e0ecff', margin: '16px 0' },
  sidebarFooter: { display: 'flex', alignItems: 'center', gap: 10 },
  userSection:   { flex: 1, display: 'flex', alignItems: 'center', gap: 10 },
  userAvatar: {
    width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, color: '#fff',
  },
  userInfo: { overflow: 'hidden' },
  userName: { fontSize: 13, fontWeight: 600, color: '#1e293b', lineHeight: 1.2 },
  userRole: { fontSize: 10, color: '#94a3b8', marginTop: 2 },
  logoutBtn: {
    background: '#f8faff', border: '1px solid #dbeafe', color: '#64748b',
    width: 32, height: 32, borderRadius: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },

  /* Main */
  main:      { flex: 1, maxWidth: 1180, padding: '0 36px 48px', margin: '0 auto', width: '100%' },
  topbar:    { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '28px 0 24px' },
  pageTitle: { fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em', color: '#1e293b', margin: 0 },
  pageSub:   { color: '#64748b', fontSize: 13, marginTop: 4 },
  topbarActions: { display: 'flex', gap: 8 },
  iconBtn: {
    width: 36, height: 36, borderRadius: 9, background: '#fff',
    border: '1px solid #dbeafe', color: '#64748b',
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },

  /* Extension banner */
  extensionBanner: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    background: '#fff', border: '1px solid #bfdbfe', borderRadius: 12,
    padding: '12px 18px', marginBottom: 24,
    boxShadow: '0 1px 4px rgba(37,99,235,0.06)',
  },
  extLeft:  { display: 'flex', alignItems: 'center', gap: 12 },
  extIcon:  { width: 34, height: 34, borderRadius: 9, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  extTitle: { fontSize: 13, fontWeight: 600, color: '#1e293b', margin: 0 },
  extSub:   { fontSize: 11, color: '#64748b', margin: 0 },
  extBtn: {
    display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap',
    background: '#eff6ff', color: '#1d4ed8',
    border: '1px solid #bfdbfe', padding: '7px 14px',
    borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
  },

  /* Stats */
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 },
  statCard: {
    background: '#fff', borderRadius: 12, border: '1px solid',
    padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12,
    boxShadow: '0 1px 3px rgba(37,99,235,0.05)',
  },
  statIcon: { width: 42, height: 42, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  statVal:  { fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1 },
  statLbl:  { fontSize: 11, color: '#64748b', marginTop: 3, fontWeight: 500 },

  /* Cards */
  card: {
    background: '#fff', border: '1px solid #dbeafe',
    borderRadius: 14, padding: '22px', marginBottom: 20,
    boxShadow: '0 1px 4px rgba(37,99,235,0.05)',
  },
  cardHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 },
  cardTitle:  { display: 'flex', alignItems: 'center', gap: 9, fontSize: 15, fontWeight: 700, color: '#1e293b', margin: 0 },
  cardDesc:   { fontSize: 11, color: '#94a3b8', marginTop: 3 },
  secureBadge: {
    display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 600,
    padding: '4px 10px', background: '#f0fdf4', border: '1px solid #a7f3d0',
    borderRadius: 20, color: '#059669', whiteSpace: 'nowrap',
  },

  /* Form */
  form:     { display: 'flex', flexDirection: 'column', gap: 14 },
  inputWrap:{ display: 'flex', flexDirection: 'column', gap: 5 },
  label:    { fontSize: 12, fontWeight: 600, color: '#475569' },
  input: {
    background: '#f8faff', border: '1px solid #dbeafe',
    borderRadius: 9, padding: '11px 14px', color: '#1e293b', fontSize: 13,
    fontFamily: 'inherit', transition: 'border-color 0.2s',
  },
  dropZone: {
    border: '2px dashed', borderRadius: 11, padding: '28px 20px',
    cursor: 'pointer', transition: 'all 0.18s', textAlign: 'center',
  },
  dropInner:   { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 },
  dropIconRing:{ width: 52, height: 52, borderRadius: '50%', background: '#eff6ff', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  dropTitle:   { fontSize: 14, fontWeight: 600, color: '#1e293b' },
  dropHint:    { fontSize: 12, color: '#94a3b8' },
  filePreview: { display: 'flex', alignItems: 'center', gap: 12, width: '100%' },
  fileIconBox: { width: 40, height: 40, borderRadius: 9, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  fileName:    { fontWeight: 600, fontSize: 13, color: '#1e293b' },
  fileSize:    { fontSize: 11, color: '#94a3b8' },
  fileClear:   { background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 },
  progressWrap:{ display: 'flex', flexDirection: 'column', gap: 5 },
  progressTrack:{ height: 4, background: '#dbeafe', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', background: 'linear-gradient(90deg, #2563eb, #60a5fa)', borderRadius: 2, transition: 'width 0.3s ease' },
  progressLabel:{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b' },
  errorBox:    { display: 'flex', alignItems: 'center', gap: 8, padding: '9px 13px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 9, color: '#dc2626', fontSize: 12 },
  errorDismiss:{ marginLeft: 'auto', background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 11, fontWeight: 600 },
  uploadBtn: {
    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#fff', border: 'none',
    borderRadius: 9, padding: '11px', fontSize: 13, fontWeight: 700, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
    boxShadow: '0 2px 8px rgba(37,99,235,0.25)', transition: 'opacity 0.2s',
  },
  spinner: {
    display: 'inline-block', width: 13, height: 13, borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff',
    animation: 'spin 0.7s linear infinite',
  },

  /* Search */
  searchBox:  { display: 'flex', alignItems: 'center', gap: 7, background: '#f8faff', border: '1px solid #dbeafe', borderRadius: 9, padding: '6px 11px', position: 'relative' },
  searchInput:{ background: 'transparent', border: 'none', color: '#1e293b', fontSize: 12, width: 150, outline: 'none', fontFamily: 'inherit' },

  /* Skeleton */
  skeletonWrap:{ display: 'flex', flexDirection: 'column', gap: 8 },
  skeleton:    { height: 68, borderRadius: 9 },

  /* Empty state */
  emptyState:{ textAlign: 'center', padding: '44px 20px' },
  emptyIcon: { width: 60, height: 60, borderRadius: '50%', background: '#eff6ff', border: '1px solid #bfdbfe', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyTitle:{ fontSize: 15, fontWeight: 600, color: '#475569', margin: '0 0 4px' },
  emptyHint: { fontSize: 12, color: '#94a3b8', margin: 0 },

  /* Meeting list */
  meetingList:{ display: 'flex', flexDirection: 'column', gap: 2, listStyle: 'none', padding: 0, margin: 0 },
  meetingRow: { display: 'flex', alignItems: 'center', gap: 14, padding: '11px 14px', borderRadius: 10, transition: 'background 0.12s' },
  meetingIconBox:{ width: 38, height: 38, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  meetingInfo: { flex: 1, minWidth: 0 },
  meetingTitle:{ fontWeight: 600, fontSize: 13, color: '#1e293b', margin: 0 },
  meetingMeta: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#94a3b8', marginTop: 3, flexWrap: 'wrap' },
  livePill:    { color: '#db2777', fontWeight: 700, fontSize: 10 },
  progressMini:    { marginTop: 6 },
  progressMiniTrack:{ height: 3, background: '#dbeafe', borderRadius: 2, overflow: 'hidden', marginBottom: 3 },
  progressMiniFill: { height: '100%', background: '#2563eb', borderRadius: 2, transition: 'width 0.3s ease' },
  progressMiniInfo: { display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#94a3b8' },
  recordingPulse:{ display: 'flex', alignItems: 'center', gap: 6, color: '#db2777', fontSize: 11, marginTop: 5 },
  pulseDot:      { width: 6, height: 6, borderRadius: '50%', background: '#db2777', display: 'inline-block' },
  meetingActions:{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 },

  /* Colorful status pills */
  statusPill: {
    display: 'flex', alignItems: 'center', gap: 5, padding: '4px 9px',
    borderRadius: 20, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap',
    border: '1px solid',
  },
  viewBtn: {
    display: 'flex', alignItems: 'center', gap: 4, padding: '5px 12px',
    background: '#eff6ff', color: '#1d4ed8',
    border: '1px solid #bfdbfe', borderRadius: 7,
    fontSize: 12, fontWeight: 600, cursor: 'pointer',
  },
  deleteBtn: {
    width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#fef2f2', color: '#ef4444',
    border: '1px solid #fecaca', borderRadius: 7, cursor: 'pointer',
  },

  /* Footer */
  footer:        { marginTop: 28, paddingTop: 18, borderTop: '1px solid #dbeafe' },
  footerContent: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 11, color: '#94a3b8', margin: 0, flexWrap: 'wrap' },
  dot:           { color: '#bfdbfe' },

  /* Modals */
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(15,30,70,0.5)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 },
  modal:        { background: '#fff', border: '1px solid #dbeafe', borderRadius: 18, padding: '26px', maxWidth: 360, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(37,99,235,0.15)' },
  modalIcon:    { width: 48, height: 48, borderRadius: '50%', background: '#fef2f2', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' },
  modalTitle:   { fontSize: 17, fontWeight: 700, color: '#1e293b', margin: '0 0 8px' },
  modalDesc:    { fontSize: 13, color: '#64748b', lineHeight: 1.55, margin: '0 0 22px' },
  modalActions: { display: 'flex', gap: 10 },
  modalCancel:  { flex: 1, padding: '10px', borderRadius: 9, background: '#f8faff', border: '1px solid #dbeafe', color: '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  modalDelete:  { flex: 1, padding: '10px', borderRadius: 9, background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', fontSize: 13, fontWeight: 600, cursor: 'pointer' },

  /* Banners */
  errorBanner: {
    position: 'fixed', top: 16, right: 16, left: 264,
    background: '#fff', border: '1px solid #fecaca', borderRadius: 10,
    padding: '11px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    zIndex: 1000, boxShadow: '0 4px 16px rgba(220,38,38,0.1)',
  },
  errorBannerContent: { display: 'flex', alignItems: 'center', gap: 10 },
  errorBannerText:    { color: '#dc2626', fontSize: 12 },
  errorBannerActions: { display: 'flex', gap: 8 },
  errorBannerRetry: {
    background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8',
    padding: '4px 11px', borderRadius: 6, fontSize: 11, fontWeight: 600,
    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
  },
  errorBannerDismiss: {
    background: 'transparent', border: '1px solid #e2e8f0', color: '#64748b',
    padding: '4px 11px', borderRadius: 6, fontSize: 11, cursor: 'pointer',
  },
  offlineBanner: {
    position: 'fixed', top: 16, right: 16, left: 264,
    background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10,
    padding: '11px 18px', display: 'flex', alignItems: 'center', gap: 10,
    zIndex: 1000, color: '#92400e', fontSize: 12, fontWeight: 500,
    boxShadow: '0 4px 16px rgba(217,119,6,0.1)',
  },
}