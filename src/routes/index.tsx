import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

export const Route = createFileRoute('/')({
  component: JagaSekolah,
})

const quizData = [
  { q: 'Dampak buruk fasilitas rusak?', opts: ['Semangat naik', 'Semangat turun', 'Tak pengaruh', 'Terkenal'], ans: 1 },
  { q: 'Manfaat toilet bersih?', opts: ['Mewah', 'Cegah penyakit', 'Bermain', 'Hemat air'], ans: 1 },
  { q: 'Di Maju Jaya, setelah piket...', opts: ['Rusak naik', 'Rusak turun 40%', 'Nilai turun', 'Sepi'], ans: 1 },
  { q: 'Survei: berapa SD rusak?', opts: ['3/10', '5/10', '7/10', '1/10'], ans: 2 },
  { q: 'Manfaat sekolah hijau?', opts: ['Udara segar', 'Banyak nyamuk', 'Gelap', 'Terganggu'], ans: 0 },
]

function JagaSekolah() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glitchRef = useRef<HTMLDivElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)

  // Checklist
  const [checks, setChecks] = useState([false, false, false, false, false])

  // Simulasi
  const [bersih, setBersih] = useState<boolean[]>([false, false, false, false, false])

  // SDG info toggles
  const [sdg4Open, setSdg4Open] = useState(false)
  const [sdg11Open, setSdg11Open] = useState(false)

  // Quiz
  const [quizPhase, setQuizPhase] = useState<'start' | 'playing' | 'done'>('start')
  const [quizIdx, setQuizIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [modalText, setModalText] = useState('')
  const [modalOk, setModalOk] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)

  const bersihCount = bersih.filter(Boolean).length

  // Particle canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    const particles: Array<{
      x: number; y: number; size: number; speedX: number; speedY: number; opacity: number; color: string
    }> = []

    function resize() {
      if (!canvas) return
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener('resize', resize)
    resize()

    for (let i = 0; i < 70; i++) {
      particles.push(makeParticle(canvas))
    }

    function animate() {
      if (!canvas || !ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const p of particles) {
        p.x += p.speedX
        p.y += p.speedY
        if (p.x < -10 || p.x > canvas.width + 10 || p.y < -10 || p.y > canvas.height + 10) {
          Object.assign(p, makeParticle(canvas))
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, 2 * Math.PI)
        ctx.fillStyle = `rgba(${p.color},${p.opacity})`
        ctx.fill()
      }
      animId = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animId)
    }
  }, [])

  // Fade-up observer
  useEffect(() => {
    const els = document.querySelectorAll('.fade-up')
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') })
    }, { threshold: 0.15 })
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [quizPhase])

  function triggerGlitch(ok: boolean, cb: () => void) {
    const el = glitchRef.current
    if (!el) { cb(); return }
    el.className = ''
    void el.offsetWidth
    el.classList.add('active')
    el.classList.add(ok ? 'glitch-bright-active' : 'glitch-dark-active')
    setTimeout(() => { el.className = ''; cb() }, 800)
  }

  function showModal(text: string, ok: boolean) {
    setModalText(text)
    setModalOk(ok)
    setModalVisible(true)
    setTimeout(() => setModalVisible(false), 2000)
  }

  function handleAnswer(sel: number) {
    const q = quizData[quizIdx]
    const ok = sel === q.ans
    const newScore = ok ? score + 20 : score
    triggerGlitch(ok, () => {
      if (ok) setScore(newScore)
      showModal(ok ? `✅ Benar! +20 (Skor ${newScore})` : `❌ Salah! +0 (Skor ${score})`, ok)
      setTimeout(() => {
        const next = quizIdx + 1
        if (next >= quizData.length) {
          setQuizPhase('done')
        } else {
          setQuizIdx(next)
        }
      }, 1500)
    })
  }

  function resetQuiz() {
    setQuizIdx(0)
    setScore(0)
    setQuizPhase('start')
  }

  const allChecked = checks.every(Boolean)

  return (
    <>
      <canvas id="particle-canvas" ref={canvasRef} />
      <div id="glitch-overlay" ref={glitchRef} />
      <div
        ref={modalRef}
        className="modal-mini"
        style={{
          display: modalVisible ? 'block' : 'none',
          background: modalOk ? '#e0f7e0' : '#ffe0e0',
          color: modalOk ? '#0b4d2e' : '#8b1a1a',
        }}
      >
        {modalText}
      </div>

      <header>
        <div className="logo">🏫 JagaSekolahSMPPJ.id <span>.netlify.app</span></div>
        <nav>
          <a href="#beranda">Beranda</a>
          <a href="#artikel">Artikel</a>
          <a href="#checklist">Checklist</a>
          <a href="#simulasi">Simulasi</a>
          <a href="#sdgs">SDGs</a>
          <a href="#kuis">Kuis</a>
          <a href="#tentang">Tentang</a>
        </nav>
      </header>

      <main>
        <section id="beranda" className="hero fade-up">
          <h1>Jaga Fasilitas, Jaga Masa Depan</h1>
          <p>Bersama kita wujudkan sekolah nyaman, sehat, dan membanggakan.</p>
        </section>

        <section id="artikel">
          <h2 className="section-title fade-up">Mengapa Menjaga Fasilitas & Lingkungan Sekolah Itu Krusial?</h2>
          <div className="article-content fade-up">
            <p>Sekolah adalah rumah kedua. Namun realita di Indonesia, banyak fasilitas pendidikan masih jauh dari kata layak. Ruang kelas bocor, meja rapuh, toilet kotor, tempat sampah minim, dan halaman gersang.</p>
            <div className="stat-box">📊 <strong>Data Kemendikbud 2024:</strong> 7 dari 10 SD mengalami kerusakan fasilitas ringan hingga berat.</div>
            <h3>⚠️ Dampak Buruk</h3>
            <ul>
              <li>🏚️ Semangat belajar menurun</li>
              <li>🦠 Risiko kesehatan meningkat</li>
              <li>💔 Vandalisme merajalela</li>
              <li>📉 Citra sekolah rendah</li>
            </ul>
            <h3>✨ Dampak Positif</h3>
            <ul>
              <li>📚 Belajar makin semangat</li>
              <li>💪 Prestasi terdongkrak</li>
              <li>🌳 Lingkungan asri & sehat</li>
              <li>🤝 Tumbuh rasa memiliki</li>
            </ul>
            <div className="example-box">🏆 <strong>Contoh Nyata:</strong> Di Kabupaten Maju Jaya, setelah regu piket peduli dibentuk, kerusakan meja turun 40% dan nilai ujian naik 5,2 poin.</div>
            <h3>🔍 Penyebab Utama</h3>
            <ul>
              <li><strong>1. Kurangnya kesadaran & rasa memiliki</strong> – Kemendikbud: pendidikan karakter penting.</li>
              <li><strong>2. Pengaruh lingkungan/pergaulan</strong> – UNICEF: perilaku dipengaruhi teman sebaya.</li>
              <li><strong>3. Kurangnya pengawasan & budaya sekolah</strong> – Program Adiwiyata KLHK.</li>
              <li><strong>4. Faktor psikologis (impulsif)</strong> – Remaja cenderung bertindak tanpa pikir panjang.</li>
            </ul>
          </div>
        </section>

        <section id="checklist">
          <h2 className="section-title fade-up">✅ Checklist Kepedulian Harian</h2>
          <div className="checklist-box fade-up">
            {[
              'Apakah hari ini kamu sudah membuang sampah pada tempatnya?',
              'Apakah kamu sudah merapikan meja dan kursi setelah digunakan?',
              'Apakah kamu ikut menjaga kebersihan kelas (menyapu/lap/piket)?',
              'Apakah kamu menghindari merusak fasilitas sekolah (coret meja/dinding)?',
              'Apakah kamu sudah mengingatkan teman jika membuang sampah sembarangan?',
            ].map((label, i) => (
              <label key={i} className="checklist-item">
                <input
                  type="checkbox"
                  checked={checks[i]}
                  onChange={() => setChecks(prev => prev.map((v, j) => j === i ? !v : v))}
                />
                {label}
              </label>
            ))}
            <div className="badge" style={{ display: allChecked ? 'block' : 'none' }}>
              🏅 Kamu Pahlawan Sekolah Hari Ini!
            </div>
          </div>
        </section>

        <section id="simulasi">
          <h2 className="section-title fade-up">🧹 Simulasi Bersih-Bersih Kelas</h2>
          <div className="simulasi-container fade-up">
            <p>Klik setiap titik kotor untuk membersihkannya! 🌟</p>
            <div className="kelas">
              <div className="dinding" />
              <div className="papan-tulis">📖 Ayo belajar!</div>
              <div className="meja" />
              <div className="kursi" />
              {[
                { cls: 'sampah1', icon: '🗑️' },
                { cls: 'sampah2', icon: '📦' },
                { cls: 'coretan', icon: '🖍️' },
                { cls: 'tumpahan', icon: '💧' },
                { cls: 'debu', icon: '💨' },
              ].map((item, i) => (
                <div
                  key={i}
                  className={`area-kotor ${item.cls}${bersih[i] ? ' bersih' : ''}`}
                  onClick={() => {
                    if (!bersih[i]) setBersih(prev => prev.map((v, j) => j === i ? true : v))
                  }}
                >
                  {item.icon}
                </div>
              ))}
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${(bersihCount / 5) * 100}%` }} />
            </div>
            <p>Area bersih: {bersihCount} / 5</p>
            <div className={`pesan-selesai${bersihCount === 5 ? ' tampil' : ''}`}>
              🎉 Kelas Sudah Bersih! Kamu hebat!
            </div>
            <button className="btn-reset-simulasi" onClick={() => setBersih([false, false, false, false, false])}>
              🔄 Kembalikan Sampah
            </button>
          </div>
        </section>

        <section id="sdgs">
          <h2 className="section-title fade-up">🌍 Dukungan SDGs</h2>
          <div className="sdgs-container fade-up">
            <div className="sdg-card">
              <h4>🎓 SDG 4</h4>
              <p><strong>Pendidikan Berkualitas</strong><br />Fasilitas terjaga membuat belajar nyaman dan efektif.</p>
              <button
                className="sdg-toggle"
                aria-expanded={sdg4Open}
                onClick={() => setSdg4Open(v => !v)}
              >
                {sdg4Open ? '▲ Tutup info' : '▼ Info selanjutnya'}
              </button>
              {sdg4Open && (
                <div className="sdg-info">
                  <p>SDG 4 bertujuan <strong>menjamin pendidikan yang inklusif, setara, dan berkualitas</strong> serta mendukung kesempatan belajar sepanjang hayat untuk semua.</p>
                  <ul>
                    <li>📚 Ruang kelas yang bersih dan terawat meningkatkan konsentrasi siswa.</li>
                    <li>🪑 Meja, kursi, dan papan tulis yang layak menunjang proses belajar-mengajar.</li>
                    <li>🚻 Toilet bersih dan air mengalir mendorong kehadiran siswi di sekolah.</li>
                    <li>🤝 Budaya merawat fasilitas membentuk karakter tanggung jawab sejak dini.</li>
                  </ul>
                  <p><em>Dengan menjaga sekolah, kita ikut mewujudkan target SDG 4: pendidikan berkualitas untuk semua anak Indonesia.</em></p>
                </div>
              )}
            </div>
            <div className="sdg-card">
              <h4>🏙️ SDG 11</h4>
              <p><strong>Kota & Permukiman Berkelanjutan</strong><br />Merawat fasilitas = merawat lingkungan bersama.</p>
              <button
                className="sdg-toggle"
                aria-expanded={sdg11Open}
                onClick={() => setSdg11Open(v => !v)}
              >
                {sdg11Open ? '▲ Tutup info' : '▼ Info selanjutnya'}
              </button>
              {sdg11Open && (
                <div className="sdg-info">
                  <p>SDG 11 bertujuan menjadikan <strong>kota dan permukiman manusia inklusif, aman, tangguh, dan berkelanjutan</strong>.</p>
                  <ul>
                    <li>🌳 Halaman sekolah hijau menyumbang ruang terbuka kota yang asri.</li>
                    <li>♻️ Pengelolaan sampah di sekolah mengurangi beban TPA dan polusi lingkungan.</li>
                    <li>🏫 Bangunan sekolah yang dirawat lebih tahan lama dan hemat sumber daya.</li>
                    <li>🚸 Lingkungan sekolah aman membentuk komunitas yang nyaman dan sehat.</li>
                  </ul>
                  <p><em>Sekolah adalah bagian dari kota — ketika kita menjaga sekolah, kita ikut membangun permukiman yang berkelanjutan.</em></p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section id="kuis">
          <h2 className="section-title fade-up">🧠 Uji Kepedulianmu</h2>
          {quizPhase === 'start' && (
            <div id="kuis-start" className="fade-up">
              <p>Seberapa paham kamu tentang menjaga fasilitas sekolah?</p>
              <button className="btn" onClick={() => { setQuizIdx(0); setScore(0); setQuizPhase('playing') }}>
                Mulai Kuis
              </button>
            </div>
          )}
          {quizPhase === 'playing' && quizIdx < quizData.length && (
            <div id="kuis-container">
              <h3>Soal {quizIdx + 1}/{quizData.length}</h3>
              <p>{quizData[quizIdx].q}</p>
              {quizData[quizIdx].opts.map((opt, i) => (
                <button key={i} className="option-btn" onClick={() => handleAnswer(i)}>{opt}</button>
              ))}
            </div>
          )}
          {quizPhase === 'done' && (
            <div id="kuis-result">
              <h3>Selesai!</h3>
              <div className="quiz-score">Skor {score}/100</div>
              <p>{score === 100 ? '🏆 Pahlawan Sekolah!' : score >= 60 ? '👍 Cukup peduli!' : '📘 Belajar lagi ya.'}</p>
              <button className="btn" onClick={resetQuiz}>🔁 Ulangi</button>
            </div>
          )}
        </section>

        <section id="tentang" className="fade-up">
          <h2 className="section-title">Tentang JagaSekolahSMPPJ.id</h2>
          <div style={{ background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(8px)', borderRadius: '2rem', padding: '2rem', maxWidth: '700px', margin: '0 auto', textAlign: 'center' }}>
            <p>Website ini lahir dari keprihatinan terhadap fasilitas sekolah di Indonesia. Mari bersama menjaga dan merawat lingkungan belajar.</p>
            <p style={{ marginTop: '1rem' }}>🌐 Deploy: jagasekolahsmppj.netlify.app</p>
          </div>
        </section>
      </main>

      <footer>
        <p>&copy; 2025 JagaSekolahSMPPJ.id — Semangat untuk sekolah Indonesia lebih baik. Deploy via Netlify ✨</p>
      </footer>
    </>
  )
}

function makeParticle(canvas: HTMLCanvasElement) {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 6 + 2,
    speedX: (Math.random() - 0.5) * 0.4,
    speedY: (Math.random() - 0.5) * 0.6 - 0.2,
    opacity: Math.random() * 0.25 + 0.05,
    color: Math.random() < 0.7 ? '100,180,120' : '255,255,200',
  }
}
