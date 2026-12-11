export const categories = {
  visual: {
    label: 'Visual',
    color: '#7965e8',
    softColor: '#f0edff',
    description:
      'Kamu cenderung lebih mudah menangkap informasi lewat apa yang dilihat. Susunan, warna, dan gambaran besar membantu materi terasa lebih jelas.',
    tips: [
      'Ubah catatan menjadi peta pikiran, diagram, atau bagan sederhana.',
      'Gunakan warna berbeda untuk membedakan ide utama dan detail penting.',
      'Cari video, ilustrasi, atau contoh visual saat menemui konsep baru.',
      'Coba tulis kembali materi dengan tata letak yang rapi dan mudah dipindai.',
    ],
  },
  auditory: {
    label: 'Auditori',
    color: '#e39a37',
    softColor: '#fff6e8',
    description:
      'Kamu cenderung lebih mudah memahami informasi lewat suara dan percakapan. Mendengar penjelasan dan mengolah ide dengan kata-kata bisa membantumu belajar.',
    tips: [
      'Diskusikan materi dengan teman atau jelaskan kembali dengan suaramu sendiri.',
      'Rekam ringkasan singkat untuk didengarkan kembali saat mengulang pelajaran.',
      'Baca catatan dengan suara pelan dan buat asosiasi lewat rima atau kata kunci.',
      'Pilih kelompok belajar kecil untuk bertanya dan bertukar penjelasan.',
    ],
  },
  kinesthetic: {
    label: 'Kinestetik',
    color: '#31a88b',
    softColor: '#e9f8f3',
    description:
      'Kamu cenderung lebih mudah memahami sesuatu dengan terlibat langsung. Pengalaman, gerakan, dan mencoba sendiri dapat membuat materi terasa lebih nyata.',
    tips: [
      'Latih konsep lewat soal, eksperimen, simulasi, atau proyek kecil.',
      'Bagi sesi belajar menjadi beberapa bagian dengan jeda gerak singkat.',
      'Gunakan kartu belajar dan pindahkan atau kelompokkan kartu saat mengulang.',
      'Hubungkan teori dengan contoh penerapan yang bisa kamu praktikkan.',
    ],
  },
}

export const questions = [
  {
    prompt: 'Ketika mempelajari materi baru, apa yang paling membantumu?',
    options: [
      { text: 'Melihat gambar, diagram, atau ilustrasi.', category: 'visual' },
      { text: 'Mendengarkan penjelasan seseorang.', category: 'auditory' },
      { text: 'Mencoba langsung atau melakukan praktik.', category: 'kinesthetic' },
    ],
  },
  {
    prompt: 'Bagaimana kamu biasanya mengingat informasi dengan lebih mudah?',
    options: [
      { text: 'Mengingat warna, bentuk, dan tulisan.', category: 'visual' },
      { text: 'Mengingat suara atau penjelasan yang didengar.', category: 'auditory' },
      { text: 'Mengingat pengalaman ketika melakukan sesuatu.', category: 'kinesthetic' },
    ],
  },
  {
    prompt: 'Saat mencatat penjelasan guru atau dosen, kamu paling sering…',
    options: [
      { text: 'Menyusun poin dengan judul, simbol, dan warna.', category: 'visual' },
      { text: 'Merekam penjelasan atau mengulang poin dengan suara.', category: 'auditory' },
      { text: 'Mencatat seperlunya lalu mencoba contoh soalnya.', category: 'kinesthetic' },
    ],
  },
  {
    prompt: 'Kamu dan teman sekelompok sedang mengerjakan proyek. Bagian mana yang paling kamu nikmati?',
    options: [
      { text: 'Membuat slide, poster, atau rancangan tampilannya.', category: 'visual' },
      { text: 'Bertukar ide dan membicarakan pembagian tugas.', category: 'auditory' },
      { text: 'Merakit, menguji, atau mengerjakan bagian praktiknya.', category: 'kinesthetic' },
    ],
  },
  {
    prompt: 'Ketika bersiap menghadapi ujian, strategi yang paling alami bagimu adalah…',
    options: [
      { text: 'Membuat rangkuman yang rapi atau kartu berwarna.', category: 'visual' },
      { text: 'Belajar bersama dan saling memberi pertanyaan.', category: 'auditory' },
      { text: 'Mengerjakan latihan soal dan simulasi ujian.', category: 'kinesthetic' },
    ],
  },
  {
    prompt: 'Kalau sebuah konsep terasa sulit, apa yang biasanya kamu lakukan?',
    options: [
      { text: 'Mencari bagan atau contoh yang menggambarkan konsep itu.', category: 'visual' },
      { text: 'Meminta seseorang menjelaskannya dengan cara berbeda.', category: 'auditory' },
      { text: 'Mencoba contoh nyata untuk melihat cara kerjanya.', category: 'kinesthetic' },
    ],
  },
  {
    prompt: 'Suasana belajar seperti apa yang paling membuatmu tetap fokus?',
    options: [
      { text: 'Meja yang tertata dengan catatan mudah terlihat.', category: 'visual' },
      { text: 'Belajar sambil mendengarkan penjelasan atau audio.', category: 'auditory' },
      { text: 'Selingan untuk bergerak dan aktivitas yang beragam.', category: 'kinesthetic' },
    ],
  },
  {
    prompt: 'Saat harus menjelaskan materi kepada teman, kamu akan…',
    options: [
      { text: 'Menggambar skema atau menunjukkan catatan.', category: 'visual' },
      { text: 'Menceritakan kembali dengan kata-kata sendiri.', category: 'auditory' },
      { text: 'Memperagakan langkah atau mengajak mereka mencoba.', category: 'kinesthetic' },
    ],
  },
]

export function getTipsForCategories(winnerCategories) {
  if (!Array.isArray(winnerCategories) || winnerCategories.length === 0) return []

  const validKeys = winnerCategories.filter((key) => Object.hasOwn(categories, key))
  if (validKeys.length === 0) return []

  const limit = validKeys.length > 1 ? 6 : 4
  const selected = []
  const seen = new Set()
  const maxTipsPerCategory = Math.max(...validKeys.map((key) => categories[key].tips.length))

  for (let tipIndex = 0; tipIndex < maxTipsPerCategory && selected.length < limit; tipIndex += 1) {
    for (const key of validKeys) {
      const tip = categories[key].tips[tipIndex]
      if (tip && !seen.has(tip)) {
        seen.add(tip)
        selected.push(tip)
        if (selected.length >= limit) break
      }
    }
  }

  return selected
}

export function calculateResult(answers) {
  const scores = { visual: 0, auditory: 0, kinesthetic: 0 }

  answers.forEach((category) => {
    if (Object.hasOwn(scores, category)) scores[category] += 1
  })

  const highestScore = Math.max(...Object.values(scores))
  const winners = highestScore === 0
    ? []
    : Object.keys(scores).filter((category) => scores[category] === highestScore)

  return {
    scores,
    categories: winners,
    isTie: winners.length > 1,
  }
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false
  const trimmed = email.trim()
  if (!trimmed) return false
  if (
    trimmed.includes('..') ||
    trimmed.startsWith('.') ||
    trimmed.includes('.@') ||
    trimmed.includes('@.')
  ) {
    return false
  }
  return /^[^\s@]+@(?:[^\s@.]+\.)+[^\s@.]{2,}$/.test(trimmed)
}

export function validateStudentFields(name, email) {
  const errors = { name: '', email: '' }
  if (typeof name !== 'string' || !name.trim()) {
    errors.name = 'Nama lengkap wajib diisi.'
  }
  if (typeof email !== 'string' || !email.trim()) {
    errors.email = 'Email wajib diisi.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Masukkan alamat email dengan format yang valid, ya.'
  }
  return errors
}

export function validateStudent(name, email) {
  const errors = validateStudentFields(name, email)
  return errors.name || errors.email || ''
}