import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Compass,
  Hand,
  Lightbulb,
  Mail,
  Menu,
  RotateCcw,
  Sparkles,
  Target,
  UserRound,
  X,
} from 'lucide-react'
import {
  calculateResult,
  categories,
  getTipsForCategories,
  questions,
  validateStudent,
  validateStudentFields,
} from './data.js'

const QUIZ_STORAGE_KEY = 'belajarpas_quiz_state_v1'
const VALID_STAGES = new Set(['questions', 'form', 'result'])

function normalizePath(pathname) {
  if (typeof pathname !== 'string') return '/'
  const clean = pathname.replace(/\/+$/, '')
  return clean || '/'
}

function createInitialQuizState() {
  return {
    stage: 'questions',
    questionIndex: 0,
    answers: Array(questions.length).fill(null),
    student: { name: '', email: '' },
  }
}

function loadQuizState() {
  const fallback = createInitialQuizState()
  try {
    const raw = window.sessionStorage.getItem(QUIZ_STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return fallback

    const answers =
      Array.isArray(parsed.answers) && parsed.answers.length === questions.length
        ? parsed.answers.map((item) => (Object.hasOwn(categories, item) ? item : null))
        : fallback.answers

    const questionIndex =
      Number.isInteger(parsed.questionIndex) &&
      parsed.questionIndex >= 0 &&
      parsed.questionIndex < questions.length
        ? parsed.questionIndex
        : 0

    const student =
      parsed.student && typeof parsed.student === 'object'
        ? {
            name: typeof parsed.student.name === 'string' ? parsed.student.name : '',
            email: typeof parsed.student.email === 'string' ? parsed.student.email : '',
          }
        : fallback.student

    const stage = VALID_STAGES.has(parsed.stage) ? parsed.stage : 'questions'
    return { stage, questionIndex, answers, student }
  } catch {
    return fallback
  }
}

function saveQuizState(state) {
  try {
    window.sessionStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage errors when storage is unavailable or restricted.
  }
}

const categoryIcons = {
  visual: Compass,
  auditory: AudioLines,
  kinesthetic: Hand,
}

function Brand({ onClick }) {
  return (
    <a className="brand" href="/" onClick={onClick} aria-label="BelajarPas, beranda">
      <span className="brand-mark" aria-hidden="true"><BookOpen size={19} strokeWidth={2.5} /></span>
      <span>belajar<span className="brand-accent">pas</span></span>
    </a>
  )
}

function Button({ children, variant = 'primary', className = '', type = 'button', ...props }) {
  return (
    <button type={type} className={`button button-${variant} ${className}`} {...props}>
      {children}
    </button>
  )
}

function LandingPage({ startQuiz }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!menuOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const handleResize = () => {
      if (window.innerWidth > 640) setMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
    }
  }, [menuOpen])

  return (
    <div className="landing-page">
      <header className="site-header">
        <div className="header-inner">
          <Brand onClick={(event) => { event.preventDefault(); closeMenu(); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav id="main-navigation" className={`main-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Navigasi utama">
            <a href="#home" onClick={closeMenu}>Beranda</a>
            <a href="#about" onClick={closeMenu}>Tentang</a>
            <a href="#how-it-works" onClick={closeMenu}>Cara Kerja</a>
            <Button className="nav-cta" onClick={() => { closeMenu(); startQuiz() }}>
              Mulai Kuis <ArrowRight size={16} />
            </Button>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="eyebrow"><Sparkles size={15} aria-hidden="true" /> Kenali cara belajarmu</div>
              <h1>Temukan Gaya Belajar yang <span>Paling Cocok</span> untukmu!</h1>
              <p className="hero-description">
                Kenali cara terbaikmu dalam memahami informasi dan temukan strategi belajar yang lebih efektif melalui kuis singkat.
              </p>
              <div className="hero-actions">
                <Button onClick={startQuiz}>Mulai Kuis Sekarang <ArrowRight size={18} /></Button>
                <a className="text-link" href="#about">Kenali BelajarPas <ArrowDown size={15} /></a>
              </div>
              <div className="quiz-meta" aria-label="Informasi kuis">
                <span><span className="meta-dot" aria-hidden="true" /> 8 Pertanyaan</span>
                <span className="meta-divider" aria-hidden="true" />
                <span><Clock3 size={15} aria-hidden="true" /> 3–5 Menit</span>
                <span className="meta-divider" aria-hidden="true" />
                <span><Sparkles size={15} aria-hidden="true" /> Gratis</span>
              </div>
            </div>

            <div className="hero-art" aria-label="Ilustrasi suasana belajar" role="img">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-sun" />
              <div className="art-book book-back"><span /><span /><span /></div>
              <div className="art-desk" />
              <div className="art-person">
                <div className="person-hair" />
                <div className="person-head"><span className="person-face" /></div>
                <div className="person-body"><span className="person-sleeve" /></div>
                <div className="person-arm" />
              </div>
              <div className="art-book book-front"><span /><span /><span /></div>
              <div className="art-plant"><i /><i /><i /><b /></div>
              <div className="float-card float-visual"><span className="float-icon visual-icon"><Compass size={17} /></span><span><b>Visual</b><small>Belajar dengan gambar</small></span></div>
              <div className="float-card float-audio"><span className="float-icon audio-icon"><AudioLines size={17} /></span><span><b>Temukan caramu</b><small>Mulai dari hal sederhana</small></span></div>
              <div className="art-sparkle sparkle-a">✳</div>
              <div className="art-sparkle sparkle-b">✦</div>
            </div>
          </div>
          <div className="hero-bottom-note"><span aria-hidden="true" /> Belajar lebih nyaman dimulai dari mengenal diri sendiri</div>
        </section>

        <section className="problem-section" id="about">
          <div className="section-heading">
            <span className="section-kicker">Pernah merasa begini?</span>
            <h2>Setiap orang punya cara <span>belajar yang berbeda.</span></h2>
            <p>Mungkin kamu sudah berusaha keras, tapi cara belajar yang dipakai belum terasa pas.</p>
          </div>
          <div className="problem-grid">
            <article className="problem-card">
              <span className="problem-icon problem-lilac"><CircleHelp size={21} /></span>
              <h3>Materi sulit menempel</h3>
              <p>Sudah belajar berulang kali, tapi rasanya masih belum benar-benar paham.</p>
            </article>
            <article className="problem-card">
              <span className="problem-icon problem-yellow"><Clock3 size={21} /></span>
              <h3>Fokus cepat hilang</h3>
              <p>Baru sebentar membuka buku, pikiran sudah melayang ke mana-mana.</p>
            </article>
            <article className="problem-card">
              <span className="problem-icon problem-mint"><Compass size={21} /></span>
              <h3>Belum ketemu cara yang pas</h3>
              <p>Metode orang lain belum tentu terasa cocok saat kamu mencobanya.</p>
            </article>
          </div>
        </section>

        <section className="benefits-section">
          <div className="benefits-layout">
            <div className="benefits-intro">
              <span className="section-kicker">Langkah kecil, insight baru</span>
              <h2>Belajar bukan soal lebih lama. Tapi soal <span>lebih mengenal dirimu.</span></h2>
              <p>BelajarPas membantumu mulai memahami preferensi belajar, supaya kamu bisa mencoba pendekatan yang terasa lebih sesuai.</p>
              <a className="text-link" href="#how-it-works">Lihat cara kerjanya <ArrowRight size={16} /></a>
            </div>
            <div className="benefit-list">
              <article className="benefit-item">
                <span className="benefit-icon benefit-violet"><Target size={21} /></span>
                <div><h3>Kenali kecenderunganmu</h3><p>Dapatkan gambaran apakah kamu lebih nyaman belajar secara visual, auditori, atau kinestetik.</p></div>
                <Check className="benefit-check" size={19} />
              </article>
              <article className="benefit-item">
                <span className="benefit-icon benefit-peach"><Lightbulb size={21} /></span>
                <div><h3>Temukan ide yang bisa dicoba</h3><p>Mulai dengan tips praktis yang bisa kamu sesuaikan dengan pelajaran sehari-hari.</p></div>
                <Check className="benefit-check" size={19} />
              </article>
              <article className="benefit-item">
                <span className="benefit-icon benefit-green"><Sparkles size={21} /></span>
                <div><h3>Belajar dengan lebih sadar</h3><p>Gunakan hasil sebagai titik awal untuk mengeksplorasi cara belajar yang paling membantumu.</p></div>
                <Check className="benefit-check" size={19} />
              </article>
            </div>
          </div>
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="section-heading">
            <span className="section-kicker">Mudah dan singkat</span>
            <h2>Tiga langkah untuk <span>mulai mengenal dirimu.</span></h2>
            <p>Tak perlu persiapan khusus. Jawab sesuai kebiasaanmu sehari-hari.</p>
          </div>
          <div className="steps-grid">
            <article className="step-card"><span className="step-number">01</span><span className="step-icon"><BookOpen size={23} /></span><h3>Jawab 8 pertanyaan</h3><p>Pilih jawaban yang paling menggambarkan kebiasaan belajarmu.</p></article>
            <span className="step-connector" aria-hidden="true">········›</span>
            <article className="step-card"><span className="step-number">02</span><span className="step-icon step-icon-yellow"><UserRound size={23} /></span><h3>Isi nama dan email</h3><p>Informasi ini hanya untuk menampilkan sapaan pada hasilmu.</p></article>
            <span className="step-connector" aria-hidden="true">········›</span>
            <article className="step-card"><span className="step-number">03</span><span className="step-icon step-icon-green"><Sparkles size={23} /></span><h3>Lihat hasil dan tips</h3><p>Kenali kecenderunganmu dan bawa pulang ide belajar yang praktis.</p></article>
          </div>
        </section>

        <section className="closing-cta">
          <div className="cta-decoration cta-decoration-left" aria-hidden="true">✳</div>
          <div className="cta-decoration cta-decoration-right" aria-hidden="true">✦</div>
          <span className="cta-kicker"><Sparkles size={15} aria-hidden="true" /> Waktunya kenali dirimu</span>
          <h2>Sudah Siap Menemukan<br className="desktop-break" /> Cara Belajarmu?</h2>
          <p>Mulai kuis gratis dan temukan insight kecil yang bisa bikin perjalanan belajarmu terasa lebih pas.</p>
          <Button variant="light" onClick={startQuiz}>Ikuti Kuis Gratis <ArrowRight size={17} /></Button>
          <small>Gratis · Hanya 3–5 menit · Tanpa akun</small>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main"><div><Brand onClick={(event) => { event.preventDefault(); closeMenu(); window.scrollTo({ top: 0, behavior: 'smooth' }) }} /><p>Teman kecil untuk perjalanan belajar yang lebih kamu pahami.</p></div><div className="footer-note">Dirancang untuk membantumu mulai mengenal cara belajar sendiri.</div></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} BelajarPas. Untuk belajar yang terasa lebih pas.</span><span>Dibuat dengan rasa ingin tahu <span className="footer-heart" aria-hidden="true">♥</span></span></div>
      </footer>
    </div>
  )
}

function QuizHeader({ onHome }) {
  return (
    <header className="quiz-header">
      <div className="quiz-header-inner">
        <Brand onClick={(event) => { event.preventDefault(); onHome() }} />
        <a className="quiz-exit" href="/" aria-label="Kembali ke beranda" onClick={(event) => { event.preventDefault(); onHome() }}><ArrowLeft size={16} aria-hidden="true" /> Kembali ke beranda</a>
      </div>
    </header>
  )
}

function QuizPage({
  stage,
  setStage,
  questionIndex,
  setQuestionIndex,
  answers,
  setAnswers,
  student,
  setStudent,
  onHome,
  onRestart,
}) {
  const [notice, setNotice] = useState('')
  const [name, setName] = useState(() => student.name)
  const [email, setEmail] = useState(() => student.email)
  const [fieldErrors, setFieldErrors] = useState({ name: '', email: '' })

  const allAnswered =
    answers.length === questions.length &&
    answers.every((answer) => Object.hasOwn(categories, answer))
  const hasValidStudent = !validateStudent(student.name, student.email)

  const activeStage =
    stage === 'result' && !allAnswered
      ? 'questions'
      : stage === 'result' && !hasValidStudent
        ? 'form'
        : stage === 'form' && !allAnswered
          ? 'questions'
          : stage

  const safeQuestionIndex = Math.min(Math.max(questionIndex, 0), questions.length - 1)
  const question = questions[safeQuestionIndex]
  const result = useMemo(() => calculateResult(answers), [answers])
  const progress =
    activeStage === 'result' || activeStage === 'form'
      ? 100
      : ((safeQuestionIndex + 1) / questions.length) * 100

  function goNext() {
    if (!answers[safeQuestionIndex]) {
      setNotice('Pilih satu jawaban dulu sebelum melanjutkan.')
      return
    }
    setNotice('')
    if (safeQuestionIndex === questions.length - 1) {
      const firstUnanswered = answers.findIndex((answer) => !Object.hasOwn(categories, answer))
      if (firstUnanswered !== -1) {
        setQuestionIndex(firstUnanswered)
        setNotice('Lengkapi semua pertanyaan terlebih dahulu, ya.')
        return
      }
      setStage('form')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setQuestionIndex((index) => Math.min(index + 1, questions.length - 1))
  }

  function goPrevious() {
    setNotice('')
    if (safeQuestionIndex > 0) {
      setQuestionIndex((index) => Math.max(index - 1, 0))
    }
  }

  function submitStudent(event) {
    event.preventDefault()
    if (!allAnswered) {
      const firstUnanswered = answers.findIndex((answer) => !Object.hasOwn(categories, answer))
      setQuestionIndex(firstUnanswered === -1 ? 0 : firstUnanswered)
      setStage('questions')
      setNotice('Lengkapi semua pertanyaan terlebih dahulu, ya.')
      return
    }

    const errors = validateStudentFields(name, email)
    if (errors.name || errors.email) {
      setFieldErrors(errors)
      return
    }

    setStudent({ name: name.trim(), email: email.trim() })
    setFieldErrors({ name: '', email: '' })
    setStage('result')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function restartQuiz() {
    setNotice('')
    setName('')
    setEmail('')
    setFieldErrors({ name: '', email: '' })
    onRestart()
  }

  return (
    <div className="quiz-page">
      <QuizHeader onHome={onHome} />
      <main className="quiz-main">
        <div className="quiz-intro">
          <span className="section-kicker">Ruang kecil untuk mengenal diri</span>
          <h1>{activeStage === 'result' ? 'Ini cara belajarmu.' : 'Yuk, temukan cara belajarmu.'}</h1>
          <p>Tak ada jawaban benar atau salah. Pilih yang paling terasa seperti dirimu.</p>
        </div>
        <div className="quiz-card">
          <div className="quiz-progress-row">
            <span>
              {activeStage === 'questions'
                ? `Pertanyaan ${safeQuestionIndex + 1} dari ${questions.length}`
                : activeStage === 'form'
                  ? 'Satu langkah lagi'
                  : 'Hasil kuismu'}
            </span>
            <span>{Math.round(progress)}% selesai</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Progress kuis"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <span style={{ width: `${progress}%` }} />
          </div>

          {activeStage === 'questions' && (
            <section className="question-content" aria-live="polite">
              <span className="question-label">PILIH YANG PALING MENGGAMBARKANMU</span>
              <h2>{question.prompt}</h2>
              <div className="answer-list" role="group" aria-label={`Pilihan untuk pertanyaan ${safeQuestionIndex + 1}`}>
                {question.options.map((option, optionIndex) => {
                  const selected = answers[safeQuestionIndex] === option.category
                  const LetterIcon = categoryIcons[option.category]
                  return (
                    <button
                      type="button"
                      key={option.category}
                      className={`answer-option ${selected ? 'answer-selected' : ''}`}
                      onClick={() => {
                        setAnswers((current) =>
                          current.map((answer, index) => (index === safeQuestionIndex ? option.category : answer)),
                        )
                        setNotice('')
                      }}
                      aria-pressed={selected}
                    >
                      <span className={`answer-symbol answer-${option.category}`} aria-hidden="true"><LetterIcon size={19} /></span>
                      <span className="answer-copy"><span className="answer-letter">{String.fromCharCode(65 + optionIndex)}</span>{option.text}</span>
                      <span className="answer-radio" aria-hidden="true">{selected && <span />}</span>
                    </button>
                  )
                })}
              </div>
              {notice && <p className="inline-error" role="alert">{notice}</p>}
              <div className="quiz-controls">
                <Button variant="outline" onClick={goPrevious} disabled={safeQuestionIndex === 0}>
                  <ChevronLeft size={17} /> Sebelumnya
                </Button>
                <Button onClick={goNext}>
                  {safeQuestionIndex === questions.length - 1 ? 'Lihat Hasil' : 'Selanjutnya'}{' '}
                  {safeQuestionIndex === questions.length - 1 ? <Sparkles size={16} /> : <ChevronRight size={17} />}
                </Button>
              </div>
              <p className="privacy-hint"><Check size={14} aria-hidden="true" /> Jawabanmu hanya dipakai untuk menghitung hasil kuis ini.</p>
            </section>
          )}

          {activeStage === 'form' && (
            <section className="form-content">
              <span className="question-label">HASILNYA SUDAH DEKAT</span>
              <h2>Siapa yang sedang belajar hari ini?</h2>
              <p className="form-intro">Isi nama dan email untuk melihat hasil kuis. Informasimu hanya digunakan di halaman ini dan tidak dikirim ke mana pun.</p>
              <form className="student-form" onSubmit={submitStudent} noValidate>
                <label htmlFor="student-name">Nama lengkap</label>
                <div className={`input-wrap ${fieldErrors.name ? 'input-wrap-invalid' : ''}`}>
                  <UserRound size={18} aria-hidden="true" />
                  <input
                    id="student-name"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value)
                      if (fieldErrors.name) setFieldErrors((current) => ({ ...current, name: '' }))
                    }}
                    placeholder="Contoh: Alya Putri"
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'student-name-error' : undefined}
                  />
                </div>
                {fieldErrors.name && <p id="student-name-error" className="inline-error form-error" role="alert">{fieldErrors.name}</p>}

                <label htmlFor="student-email">Email</label>
                <div className={`input-wrap ${fieldErrors.email ? 'input-wrap-invalid' : ''}`}>
                  <Mail size={18} aria-hidden="true" />
                  <input
                    id="student-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (fieldErrors.email) setFieldErrors((current) => ({ ...current, email: '' }))
                    }}
                    placeholder="nama@email.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'student-email-error' : undefined}
                  />
                </div>
                {fieldErrors.email && <p id="student-email-error" className="inline-error form-error" role="alert">{fieldErrors.email}</p>}

                <Button className="form-submit" type="submit">Lihat Hasil Saya <ArrowRight size={17} /></Button>
              </form>
              <button
                type="button"
                className="back-to-quiz"
                onClick={() => {
                  setStage('questions')
                  setQuestionIndex(questions.length - 1)
                }}
              >
                <ChevronLeft size={16} /> Kembali ke pertanyaan
              </button>
            </section>
          )}

          {activeStage === 'result' && (
            <ResultContent result={result} student={student} onRestart={restartQuiz} onHome={onHome} />
          )}
        </div>
        <div className="quiz-footer-note"><Sparkles size={14} aria-hidden="true" /> Hasil ini adalah gambaran preferensi, bukan label yang membatasi dirimu.</div>
      </main>
    </div>
  )
}

function ResultContent({ result, student, onRestart, onHome }) {
  const names = result.categories.map((key) => categories[key].label)
  const tips = getTipsForCategories(result.categories)
  const title =
    result.categories.length === 0
      ? 'Hasil belajarmu siap.'
      : result.isTie
        ? 'Kamu punya kecenderungan kombinasi!'
        : `Kamu cenderung ${names[0]}.`
  const firstName = student.name.trim().split(/\s+/)[0]

  return (
    <section className="result-content">
      <div className="result-celebration">
        <span className="result-spark" aria-hidden="true"><Sparkles size={22} /></span>
        <div>
          <span className="question-label">HASIL BELAJARMU</span>
          <h2>{firstName ? `Keren, ${firstName}!` : 'Keren, kamu sudah selesai!'}</h2>
          <p className="result-title">{title}</p>
        </div>
      </div>
      <div className="result-tags">
        {result.categories.map((key) => {
          const Icon = categoryIcons[key]
          return <span key={key} className={`result-tag tag-${key}`}><Icon size={16} aria-hidden="true" /> {categories[key].label}</span>
        })}
      </div>
      <p className="result-description">{result.categories.map((key) => categories[key].description).join(' ')}</p>

      <div className="score-panel">
        <div className="score-heading">
          <div><span className="question-label">GAMBARAN SKOR</span><h3>Setiap cara punya kekuatannya</h3></div>
          <span className="score-total">{questions.length} jawaban</span>
        </div>
        <div className="score-bars">
          {Object.entries(categories).map(([key, category]) => {
            const Icon = categoryIcons[key]
            return (
              <div className="score-row" key={key}>
                <span className={`score-label score-${key}`}><Icon size={16} aria-hidden="true" /> {category.label}</span>
                <div className="score-track" role="img" aria-label={`${category.label}: ${result.scores[key]} dari ${questions.length}`}>
                  <span style={{ width: `${(result.scores[key] / questions.length) * 100}%`, backgroundColor: category.color }} />
                </div>
                <strong>{result.scores[key]}</strong>
              </div>
            )
          })}
        </div>
      </div>

      <div className="tips-heading">
        <span className="tips-bulb" aria-hidden="true"><Lightbulb size={20} /></span>
        <div><span className="question-label">COBA MULAI DARI SINI</span><h3>Tips belajar yang bisa kamu coba</h3></div>
      </div>
      <ul className="tips-list">
        {tips.map((tip) => <li key={tip}><span aria-hidden="true"><Check size={14} /></span>{tip}</li>)}
      </ul>
      <p className="result-caveat"><CircleHelp size={16} aria-hidden="true" /> Hasil kuis ini hanya gambaran preferensi belajar untuk refleksi diri, bukan diagnosis atau penilaian ilmiah yang mutlak. Kamu tetap bisa belajar dengan banyak cara.</p>
      <div className="result-actions">
        <Button variant="outline" onClick={onRestart}><RotateCcw size={16} /> Ulangi Kuis</Button>
        <Button onClick={onHome}><BookOpen size={16} /> Kembali ke Beranda</Button>
      </div>
    </section>
  )
}

function NotFound({ onHome, onQuiz }) {
  return (
    <main className="not-found">
      <span className="not-found-icon" aria-hidden="true"><BookOpen size={27} /></span>
      <span className="section-kicker">Halaman tidak ditemukan</span>
      <h1>Sepertinya kamu tersesat sebentar.</h1>
      <p>Yuk kembali ke beranda atau langsung mulai kuis.</p>
      <div>
        <Button onClick={onHome}>Kembali ke Beranda</Button>
        <Button variant="outline" onClick={onQuiz}>Mulai Kuis <ArrowRight size={16} /></Button>
      </div>
    </main>
  )
}

export default function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname))
  const [quizState, setQuizState] = useState(() => loadQuizState())

  useEffect(() => {
    const handlePopState = () => setPath(normalizePath(window.location.pathname))
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    saveQuizState(quizState)
  }, [quizState])

  useEffect(() => {
    if (path === '/quiz') {
      document.title =
        quizState.stage === 'result'
          ? 'Hasil Kuismu — BelajarPas'
          : 'Kuis Gaya Belajar — BelajarPas'
    } else if (path === '/') {
      document.title = 'BelajarPas — Temukan Cara Belajarmu'
    } else {
      document.title = 'Halaman Tidak Ditemukan — BelajarPas'
    }
  }, [path, quizState.stage])

  function navigate(nextPath) {
    const normalized = normalizePath(nextPath)
    if (normalizePath(window.location.pathname) !== normalized) {
      window.history.pushState({}, '', normalized)
    }
    setPath(normalized)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function startQuiz() {
    const fresh = createInitialQuizState()
    setQuizState(fresh)
    saveQuizState(fresh)
    navigate('/quiz')
  }

  function goHome() {
    navigate('/')
  }

  if (path === '/quiz') {
    return (
      <QuizPage
        stage={quizState.stage}
        setStage={(nextStage) =>
          setQuizState((current) => ({
            ...current,
            stage: typeof nextStage === 'function' ? nextStage(current.stage) : nextStage,
          }))
        }
        questionIndex={quizState.questionIndex}
        setQuestionIndex={(nextIndex) =>
          setQuizState((current) => ({
            ...current,
            questionIndex: typeof nextIndex === 'function' ? nextIndex(current.questionIndex) : nextIndex,
          }))
        }
        answers={quizState.answers}
        setAnswers={(nextAnswers) =>
          setQuizState((current) => ({
            ...current,
            answers: typeof nextAnswers === 'function' ? nextAnswers(current.answers) : nextAnswers,
          }))
        }
        student={quizState.student}
        setStudent={(nextStudent) =>
          setQuizState((current) => ({
            ...current,
            student: typeof nextStudent === 'function' ? nextStudent(current.student) : nextStudent,
          }))
        }
        onHome={goHome}
        onRestart={startQuiz}
      />
    )
  }
  if (path !== '/') return <NotFound onHome={goHome} onQuiz={startQuiz} />
  return <LandingPage startQuiz={startQuiz} />
}