import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Download, Lightbulb, Mic, Send } from 'lucide-react'
import { HelpWord } from '@/components/HelpWord'
import { Mascot } from '@/components/Mascot'
import { Bar, Say } from '@/components/ui'
import { bandOf } from '@/content/jobs'
import { starters, topics, type Topic } from '@/content/tutorTalk'
import { useCourse } from '@/lib/courses'
import { chat, hasAI, isMobile, MODEL_SIZE, startAI, useAi, type ChatTurn } from '@/lib/ai'
import { listenOnce, recognitionSupported, say } from '@/lib/speech'
import { useApp } from '@/lib/store'
import { moderate, safeReply } from '@/lib/moderation'
import { approved } from '@/lib/tutorGuard'
import { botReply, firstLine, startBot, type BotState } from '@/lib/tutorBot'
import { checkWriting, type Issue } from '@/lib/writingCheck'

interface Msg {
  me: boolean
  text: string
  es?: string
  issues?: Issue[]
  /** La misma idea, dicha bien. */
  better?: string
}

const SCENARIO: Topic = {
  id: 'scenario',
  label: 'Tu misión',
  q: ["Imagine I'm the other person. How do you start the conversation?", 'Good. What do you say next?', 'Now ask me a question.', 'How do you finish the conversation?'],
}

/** Aviso discreto: la mejora se ofrece, nunca bloquea la charla. */
function Upgrade() {
  const { state, pct } = useAi()
  const auto = useApp((s) => s.settings.aiAuto)
  const update = useApp((s) => s.updateSettings)
  useEffect(() => {
    if (auto || !isMobile) void startAI()
  }, [auto])
  if (state === 'loading') {
    return (
      <div className="ai-strip">
        <span className="small grow">Mejorando tu tutor en segundo plano. Podés seguir charlando.</span>
        <div style={{ width: 90 }}><Bar value={pct * 100} sun /></div>
      </div>
    )
  }
  if (state === 'idle' && isMobile && !auto) {
    return (
      <div className="ai-strip">
        <span className="small grow">Ya podés descargar un tutor más inteligente ({MODEL_SIZE}, mejor con wifi).</span>
        <button className="btn sun sm" onClick={() => { update({ aiAuto: true }); void startAI() }}><Download size={15} /> Descargar</button>
      </div>
    )
  }
  return null
}

export function TutorPage() {
  const scenario = (useLocation().state as { scenario?: string } | null)?.scenario
  const { group, level, name } = useApp((s) => s.profile)
  const course = useCourse()
  const list = useMemo(() => {
    const mine = course.source === 'import' ? course.units.filter((u) => u.theme === 'Tema de tu libro').map((u): Topic => ({ id: u.id, label: u.title, q: u.lessons[0]!.speaking })) : []
    return [...mine, ...topics[group][bandOf(level)]]
  }, [course, group, level])
  const first = useMemo(() => {
    const s = startBot(group, level)
    return scenario ? { ...s, topic: SCENARIO } : s
  }, [group, level, scenario])
  const bot = useRef<BotState>(first)
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ me: false, text: firstLine(first, name), es: scenario ? `Misión: ${scenario}` : undefined }])
  const [v, setV] = useState('')
  const [busy, setBusy] = useState(false)
  const [tips, setTips] = useState(false)
  const [mic, setMic] = useState(false)
  const strikes = useRef(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => { if (!paused) return; const t = setTimeout(() => setPaused(false), 60_000); return () => clearTimeout(t) }, [paused])
  const addXp = useApp((s) => s.addXp)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs, busy])

  const answer = async (text: string, all: Msg[]) => {
    const r = botReply(bot.current, text)
    bot.current = r.state
    let out = r.text
    if (hasAI()) {
      const turns: ChatTurn[] = all.slice(-8).map((m) => ({ role: m.me ? 'user' : 'model', text: m.text }))
      const system = `You are a friendly English tutor for a ${group === 'kid' ? 'child' : group === 'teen' ? 'teenager' : 'adult'}. Level: ${level}. ${scenario ? `Role-play: ${scenario}.` : ''} Reply in one or two short sentences of perfect, natural British English at ${level} level, then ask one question about the topic. Never use Spanish, lists, emojis or formatting. Keep it safe for teenagers: no sexual content, violence, drugs, insults or politics, and never ask for personal data such as addresses, phone numbers or passwords.`
      // Si el modelo tarda demasiado, contesta el tutor propio.
      out = await Promise.race([chat(turns, system), new Promise<string>((ok) => setTimeout(() => ok(''), 30_000))]).catch(() => '') || r.text
      // Solo se muestra si el inglés está perfecto y el contenido es apropiado.
      if (out !== r.text && !(await approved(out))) out = r.text
      const mine = all.at(-1)
      if (mine?.me && mine.issues?.length) {
        const fix = await Promise.race([chat([{ role: 'user', text: mine.text }], 'Rewrite the learner sentence in correct, natural English. Keep the same meaning and roughly the same words. Answer with the corrected sentence only.', 80), new Promise<string>((ok) => setTimeout(() => ok(''), 20_000))]).catch(() => '')
        if (fix && fix.toLowerCase() !== mine.text.toLowerCase() && (await approved(fix))) setMsgs((m) => m.map((x) => (x === mine ? { ...x, better: fix } : x)))
      }
    } else {
      await new Promise((ok) => setTimeout(ok, 450 + Math.min(out.length * 8, 700)))
    }
    setMsgs((m) => [...m, { me: false, text: out, es: r.es }])
    setBusy(false)
    say(out)
  }

  const send = (raw = v) => {
    const text = raw.trim()
    if (!text || busy || paused) return
    const mod = moderate(text)
    if (mod.flag !== 'ok') {
      if (mod.flag === 'insult' || mod.flag === 'hate') strikes.current++
      const reply = safeReply(mod.flag, bot.current.topic.q[bot.current.i] ?? '', strikes.current)
      if (mod.flag === 'insult' && strikes.current >= 3) { setPaused(true); strikes.current = 0 }
      setMsgs((m) => [...m, { me: true, text: mod.masked }, { me: false, text: reply.text, es: reply.es }])
      setV('')
      setTips(false)
      say(reply.text)
      return
    }
    const issues = checkWriting(/[.!?]$/.test(text) ? text : `${text}.`).slice(0, 3)
    const all = [...msgs, { me: true, text, issues }]
    setMsgs(all)
    setV('')
    setBusy(true)
    setTips(false)
    addXp(2)
    void answer(text, all)
  }

  const changeTopic = (t: Topic) => {
    bot.current = { ...bot.current, topic: t, i: 0, seen: [...bot.current.seen, t.id] }
    setMsgs((m) => [...m, { me: false, text: `OK, let's talk about this. ${t.q[0]}` }])
    say(t.q[0]!)
  }

  const listen = async () => {
    setMic(true)
    try {
      const heard = await listenOnce().promise
      if (heard[0]) send(heard[0])
    } catch {
      /* sin permiso o sin voz: sigue por escrito */
    }
    setMic(false)
  }

  return (
    <div className="page tutor">
      <div className="tutor-head">
        <Mascot mood={busy ? 'think' : 'talk'} size={58} />
        <div className="grow">
          <h1>Pimbi, tu tutor</h1>
          <p className="muted small">Charlá en inglés. Te corrige al momento. Nivel {level}.</p>
        </div>
      </div>
      <Upgrade />
      {!scenario && (
        <div className="tabs" role="list" aria-label="Temas">
          {list.map((t) => <button key={t.id} className="tab" onClick={() => changeTopic(t)}>{t.label}</button>)}
        </div>
      )}
      <div className="chat" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`msg-row ${m.me ? 'me' : ''}`}>
            <div className={`msg ${m.me ? 'me' : 'bot'}`}>
              {m.text}
              {m.es && <div className="small muted" style={{ marginTop: 4 }}>{m.es}</div>}
              {!m.me && <div style={{ marginTop: 6 }}><Say text={m.text} sm /></div>}
            </div>
            {m.issues?.map((h, k) => <div key={k} className="fixit"><b>{h.match}</b>: {h.msg}</div>)}
            {m.better && <div className="fixit good">Mejor así: <b>{m.better}</b></div>}
            {m.me && m.issues?.length === 0 && <div className="fixit good">Bien escrito</div>}
          </div>
        ))}
        {busy && <div className="msg bot typing" aria-label="Escribiendo"><i /><i /><i /></div>}
        <div ref={end} />
      </div>
      {tips && (
        <div className="row">
          {starters[bandOf(level)].map((s) => <button key={s} className="chip sky" onClick={() => setV(s.replace(/….*/, ' '))}>{s}</button>)}
        </div>
      )}
      <form className="chat-bar" onSubmit={(e) => { e.preventDefault(); send() }}>
        <button type="button" className="icon-btn plain" aria-label="¿Cómo empiezo?" onClick={() => setTips(!tips)}><Lightbulb size={20} /></button>
        <input className="input" value={v} onChange={(e) => setV(e.target.value)} placeholder={paused ? 'Pausa de un minuto…' : 'Write in English…'} disabled={paused} aria-label="Tu mensaje" autoComplete="off" />
        {recognitionSupported() && <button type="button" className={`icon-btn ${mic ? 'on' : ''}`} aria-label="Hablar" onClick={() => void listen()}><Mic size={18} /></button>}
        <button className="icon-btn on" disabled={busy || paused || !v.trim()} aria-label="Enviar"><Send size={18} /></button>
      </form>
      <HelpWord />
    </div>
  )
}
