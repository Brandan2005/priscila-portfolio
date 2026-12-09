import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { BookOpen, BookText, Briefcase, Clapperboard, Clock, Dumbbell, Ear, Flame, Gauge, GraduationCap, Heart, Home, Languages, LayoutGrid, LifeBuoy, Map, MessageCircle, PenLine, Settings as Cog, Table2, Tv, Infinity as InfinityIcon, type LucideIcon } from 'lucide-react'
import { Capacitor } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'
import { StatusBar, Style } from '@capacitor/status-bar'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { HoverWord } from '@/components/HoverWord'
import { Logo } from '@/components/Logo'
import { Mascot } from '@/components/Mascot'
import { Splash } from '@/components/Splash'
import { useAccount, watchAccount } from '@/lib/account'
import { tapFeel } from '@/lib/feel'
import { scheduleReminders } from '@/lib/reminders'
import { todayKey } from '@/lib/text'
import { AuthPage } from '@/pages/Auth'
import { DeleteAccountPage, PrivacyPage, TermsPage } from '@/pages/Legal'
import { warmUpAds } from '@/lib/ads'
import { MorePage } from '@/pages/More'
import { WordSheet } from '@/components/ui'
import { useBoot } from '@/lib/courses'
import { setVoicePrefs } from '@/lib/speech'
import { useApp } from '@/lib/store'
import { HomePage } from '@/pages/Home'

// Cada pantalla se baja recién cuando se abre: la app arranca más rápido.
const SupportPage = lazy(() => import('@/pages/Support').then((m) => ({ default: m.SupportPage })))
const AboutPage = lazy(() => import('@/pages/About').then((m) => ({ default: m.AboutPage })))
const TensesPage = lazy(() => import('@/pages/Tenses').then((m) => ({ default: m.TensesPage })))
const EndlessPage = lazy(() => import('@/pages/Endless').then((m) => ({ default: m.EndlessPage })))
const WatchPage = lazy(() => import('@/pages/Watch').then((m) => ({ default: m.WatchPage })))
const InterviewSimPage = lazy(() => import('@/pages/InterviewSim').then((m) => ({ default: m.InterviewSimPage })))
const CoursePage = lazy(() => import('@/pages/Course').then((m) => ({ default: m.CoursePage })))
const LessonPage = lazy(() => import('@/pages/Lesson').then((m) => ({ default: m.LessonPage })))
const GrammarStep = lazy(() => import('@/pages/LessonSteps').then((m) => ({ default: m.GrammarStep })))
const MicroStep = lazy(() => import('@/pages/LessonSteps').then((m) => ({ default: m.MicroStep })))
const ListenStep = lazy(() => import('@/pages/LessonSteps').then((m) => ({ default: m.ListenStep })))
const PracticeStep = lazy(() => import('@/pages/LessonSteps').then((m) => ({ default: m.PracticeStep })))
const SoundsStep = lazy(() => import('@/pages/LessonSteps').then((m) => ({ default: m.SoundsStep })))
const SpeakStep = lazy(() => import('@/pages/LessonSteps').then((m) => ({ default: m.SpeakStep })))
const VocabStep = lazy(() => import('@/pages/LessonSteps').then((m) => ({ default: m.VocabStep })))
const WriteStep = lazy(() => import('@/pages/LessonSteps').then((m) => ({ default: m.WriteStep })))
const PracticeHub = lazy(() => import('@/pages/Practice').then((m) => ({ default: m.PracticeHub })))
const ReviewPage = lazy(() => import('@/pages/Practice').then((m) => ({ default: m.ReviewPage })))
const MistakesPage = lazy(() => import('@/pages/Practice').then((m) => ({ default: m.MistakesPage })))
const DrillPage = lazy(() => import('@/pages/Practice').then((m) => ({ default: m.DrillPage })))
const VerbsPage = lazy(() => import('@/pages/Verbs').then((m) => ({ default: m.VerbsPage })))
const SoundsPage = lazy(() => import('@/pages/Sounds').then((m) => ({ default: m.SoundsPage })))
const ExamPage = lazy(() => import('@/pages/Exam').then((m) => ({ default: m.ExamPage })))
const WritingPage = lazy(() => import('@/pages/Writing').then((m) => ({ default: m.WritingPage })))
const DictionaryPage = lazy(() => import('@/pages/Dictionary').then((m) => ({ default: m.DictionaryPage })))
const TutorPage = lazy(() => import('@/pages/Tutor').then((m) => ({ default: m.TutorPage })))
const SettingsPage = lazy(() => import('@/pages/Settings').then((m) => ({ default: m.SettingsPage })))
const LibraryPage = lazy(() => import('@/pages/Library').then((m) => ({ default: m.LibraryPage })))
const WelcomePage = lazy(() => import('@/pages/Welcome').then((m) => ({ default: m.WelcomePage })))
const LevelPage = lazy(() => import('@/pages/Level').then((m) => ({ default: m.LevelPage })))
const WorkPage = lazy(() => import('@/pages/Work').then((m) => ({ default: m.WorkPage })))
const ListeningPage = lazy(() => import('@/pages/Listening').then((m) => ({ default: m.ListeningPage })))
const ScenePage = lazy(() => import('@/pages/Scenes').then((m) => ({ default: m.ScenePage })))
const ScenesPage = lazy(() => import('@/pages/Scenes').then((m) => ({ default: m.ScenesPage })))
const ImportPage = lazy(() => import('@/pages/Import'))
const BookPage = lazy(() => import('@/pages/Book'))
const StoryPage = lazy(() => import('@/pages/Story'))

const NAV: { to: string; label: string; icon: LucideIcon; tab?: boolean }[] = [
  { to: '/', label: 'Hoy', icon: Home, tab: true },
  { to: '/curso', label: 'Curso', icon: Map, tab: true },
  { to: '/practicar', label: 'Practicar', icon: Dumbbell, tab: true },
  { to: '/examen', label: 'Parcial', icon: GraduationCap },
  { to: '/biblioteca', label: 'Biblioteca', icon: BookOpen },
]
const NAV2: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/tutor', label: 'Tutor', icon: MessageCircle },
  { to: '/infinito', label: 'Sin fin', icon: InfinityIcon },
  { to: '/escenas', label: 'Escenas', icon: Clapperboard },
  { to: '/mirar', label: 'Mirar y aprender', icon: Tv },
  { to: '/escucha', label: 'Escucha', icon: Ear },
  { to: '/nivel', label: 'Prueba de nivel', icon: Gauge },
  { to: '/trabajo', label: 'Trabajo', icon: Briefcase },
  { to: '/writing', label: 'Writing', icon: PenLine },
  { to: '/verbos', label: 'Verbos', icon: Table2 },
  { to: '/tiempos', label: 'Tiempos verbales', icon: Clock },
  { to: '/sonidos', label: 'Sonidos', icon: Languages },
  { to: '/diccionario', label: 'Diccionario', icon: BookText },
  { to: '/ajustes', label: 'Ajustes', icon: Cog },
]

/** Páginas abiertas: las tiendas piden poder verlas sin tener cuenta. */
const PUBLIC = (
  <>
    <Route path="/legal" element={<PrivacyPage />} />
    <Route path="/privacidad" element={<PrivacyPage />} />
    <Route path="/terminos" element={<TermsPage />} />
    <Route path="/borrar-cuenta" element={<DeleteAccountPage />} />
  </>
)

function Shell() {
  const loc = useLocation()
  const group = useApp((s) => s.profile.group)
  const streak = useApp((s) => s.streak)
  const xp = useApp((s) => s.xp)
  const nav2 = NAV2.filter((n) => n.to !== '/trabajo' || group !== 'kid')
  const more = [...NAV.filter((n) => !n.tab), ...nav2.filter((n) => n.to !== '/tutor'), { to: '/soporte', label: 'Soporte', icon: LifeBuoy }, { to: '/nosotros', label: 'Sobre nosotros', icon: Heart }]
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])
  return (
    <div className={`app ${loc.pathname === '/bienvenida' ? 'bare' : ''}`}>
      <nav className="rail" aria-label="Principal">
        <NavLink to="/" className="brand">
          <Logo />
          <b>PMB English</b>
          <span className="beta">Beta</span>
        </NavLink>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className="nav-a">
            <n.icon size={20} /> {n.label}
          </NavLink>
        ))}
        <div className="nav-sep" />
        {nav2.map((n) => (
          <NavLink key={n.to} to={n.to} className="nav-a">
            <n.icon size={20} /> {n.label}
          </NavLink>
        ))}
        <NavLink to="/soporte" className="nav-a"><LifeBuoy size={20} /> Soporte</NavLink>
        <NavLink to="/nosotros" className="nav-a"><Heart size={20} /> Sobre nosotros</NavLink>
      </nav>
      <header className="appbar">
        <Link to="/" className="appbar-brand" aria-label="Inicio"><Logo size={30} /><b>PMB English</b><span className="beta">Beta</span></Link>
        <span className="chip tomato"><Flame size={14} /> {streak}</span>
        <span className="chip sun">{xp} pts</span>
      </header>
      <main className="main">
        <ErrorBoundary key={loc.pathname}>
        <Suspense fallback={<div className="page empty"><Mascot mood="think" size={72} /><p className="muted">Cargando…</p></div>}>
          <div className="route" key={loc.pathname}>
          <Routes location={loc}>
            <Route path="/" element={<HomePage />} />
            <Route path="/mas" element={<MorePage items={more} />} />
            <Route path="/soporte" element={<SupportPage />} />
            <Route path="/nosotros" element={<AboutPage />} />
            <Route path="/infinito" element={<EndlessPage />} />
            <Route path="/mirar" element={<WatchPage />} />
            <Route path="/trabajo/entrevista" element={<InterviewSimPage />} />
            {PUBLIC}
            <Route path="/bienvenida" element={<WelcomePage />} />
            <Route path="/nivel" element={<LevelPage />} />
            <Route path="/trabajo" element={<WorkPage />} />
            <Route path="/escucha" element={<ListeningPage />} />
            <Route path="/escenas" element={<ScenesPage />} />
            <Route path="/escenas/:id" element={<ScenePage />} />
            <Route path="/curso" element={<CoursePage />} />
            <Route path="/leccion/:id" element={<LessonPage />} />
            <Route path="/leccion/:id/paso/:key" element={<MicroStep />} />
            <Route path="/leccion/:id/gramatica" element={<GrammarStep />} />
            <Route path="/leccion/:id/vocabulario" element={<VocabStep />} />
            <Route path="/leccion/:id/sonidos" element={<SoundsStep />} />
            <Route path="/leccion/:id/practica" element={<PracticeStep />} />
            <Route path="/leccion/:id/escuchar" element={<ListenStep />} />
            <Route path="/leccion/:id/hablar" element={<SpeakStep />} />
            <Route path="/leccion/:id/escribir" element={<WriteStep />} />
            <Route path="/practicar" element={<PracticeHub />} />
            <Route path="/repaso" element={<ReviewPage />} />
            <Route path="/errores" element={<MistakesPage />} />
            <Route path="/practicar/:kind" element={<DrillPage />} />
            <Route path="/verbos" element={<VerbsPage />} />
            <Route path="/tiempos" element={<TensesPage />} />
            <Route path="/sonidos" element={<SoundsPage />} />
            <Route path="/examen" element={<ExamPage />} />
            <Route path="/writing" element={<WritingPage />} />
            <Route path="/diccionario" element={<DictionaryPage />} />
            <Route path="/tutor" element={<TutorPage />} />
            <Route path="/ajustes" element={<SettingsPage />} />
            <Route path="/biblioteca" element={<LibraryPage />} />
            <Route path="/importar" element={<ImportPage />} />
            <Route path="/libro/:id/:page" element={<BookPage />} />
            <Route path="/cuento/:id" element={<StoryPage />} />
            <Route path="*" element={<div className="page empty">No encontré esa página.</div>} />
          </Routes>
          </div>
        </Suspense>
        </ErrorBoundary>
      </main>
      <nav className="tabbar" aria-label="Pestañas">
        {NAV.filter((n) => n.tab).slice(0, 2).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} onClick={tapFeel}><n.icon size={23} /> {n.label}</NavLink>
        ))}
        <NavLink to="/tutor" className="tab-mid" onClick={tapFeel} aria-label="Tutor"><span><Mascot size={46} still mood="happy" /></span>Tutor</NavLink>
        {NAV.filter((n) => n.tab).slice(2).map((n) => (
          <NavLink key={n.to} to={n.to} onClick={tapFeel}><n.icon size={23} /> {n.label}</NavLink>
        ))}
        <NavLink to="/mas" onClick={tapFeel}><LayoutGrid size={23} /> Más</NavLink>
      </nav>
      <WordSheet />
      <HoverWord />
    </div>
  )
}

/** Hasta completar el perfil, la bienvenida ocupa toda la pantalla. */
function Gate({ done }: { done: boolean }) {
  const loc = useLocation()
  if (done) return <Shell />
  if (['/bienvenida', '/nivel', '/soporte', '/nosotros', '/legal', '/privacidad', '/terminos', '/borrar-cuenta'].includes(loc.pathname)) return <Shell />
  return <Navigate to="/bienvenida" replace />
}

export default function App() {
  const ready = useBoot()
  const settings = useApp((s) => s.settings)
  useEffect(() => {
    setVoicePrefs({ voice: settings.voice, rate: settings.rate, accent: settings.accent, pitch: settings.pitch })
  }, [settings.voice, settings.rate, settings.accent, settings.pitch])
  useEffect(() => {
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    }
    apply()
    const m = window.matchMedia('(prefers-color-scheme: dark)')
    m.addEventListener('change', apply)
    return () => m.removeEventListener('change', apply)
  }, [settings.theme])
  const status = useAccount((s) => s.status)
  const done = useApp((s) => s.profile.done)
  const [intro, setIntro] = useState(true)
  const finish = useCallback(() => setIntro(false), [])
  useEffect(() => {
    watchAccount()
    if (!Capacitor.isNativePlatform()) return
    void SplashScreen.hide({ fadeOutDuration: 200 })
    void StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined)
  }, [])
  const booted = ready && status !== 'loading'
  const canAds = useApp((s) => s.profile.done && !!s.profile.birth)
  useEffect(() => {
    if (status === 'in' && canAds) warmUpAds()
  }, [status, canAds])
  const remindHour = settings.remindHour
  useEffect(() => {
    if (status !== 'in' || remindHour === null) return
    const { streak, lastActive } = useApp.getState()
    void scheduleReminders(remindHour, streak, lastActive === todayKey()).catch(() => undefined)
  }, [status, remindHour])
  return (
    <>
      {booted && (
        <BrowserRouter>
          {status === 'in' ? <Gate done={done} /> : <Routes>{PUBLIC}<Route path="/soporte" element={<SupportPage />} /><Route path="*" element={<AuthPage />} /></Routes>}
        </BrowserRouter>
      )}
      {intro && <Splash ready={booted} onDone={finish} />}
    </>
  )
}
