# Tanya AI — mode demo JSON

Chat saat ini menggunakan jawaban otomatis lokal dari **chat-demo.json**, bukan layanan AI sungguhan. Tidak perlu API key, backend AI, atau koneksi internet untuk menjawab setelah halaman dimuat.

## Menjalankan demo

Buka index.html langsung, gunakan Live Server editor, atau jalankan npm run dev. Untuk hosting statis, jalankan npm run build lalu unggah isi dist/.

Tombol Tanya AI membuka pop-up. Ketik “Halo”, pilih pertanyaan cepat, atau tulis pertanyaan sendiri. Jawaban diberi penanda Mode demo. Percakapan bertahan selama tab masih terbuka dan bisa dihapus dari pop-up.

## Isi jawaban

Katalog berisi 30 topik: sapaan, perkenalan, anggaran, saldo, pencatatan pembelian, rekap, menu, resep, bahan belanja, preferensi, jadwal makan, minum, gerak, suasana hati, dan bantuan aplikasi.

Contoh untuk presentasi:

- Halo
- Kamu bisa apa?
- Aku punya 200 ribu untuk seminggu
- Bantu atur uang makan 200 ribu → 7 hari
- Ada ide menu hemat untuk anak kos?
- Yang lain
- Bagaimana mencatat pengeluaran?
- Bagaimana melihat rekap?
- Bagaimana mengatur pengingat?
- Bagaimana menyempatkan jalan santai di sela kuliah?

Anggaran dapat dihitung dari nominal seperti Rp200.000, 200rb, 200 ribu, atau 1,5 juta. Durasi bisa ditulis 7 hari, seminggu, 2 minggu, atau 30 hari. Sebulan pada simulasi ini berarti 30 hari. Bila informasi belum lengkap, demo menanyakan jumlah dana atau durasinya.

Pertanyaan di luar katalog mendapat jawaban yang menjelaskan keterbatasan demo dan contoh topik yang didukung. Pencocokan ini berbasis kata kunci, bukan pemahaman bahasa oleh model AI.

## Mengubah JSON

Edit **chat-demo.json**:

- welcome: judul dan penjelasan pembuka.
- quickPrompts: label, ikon, dan pertanyaan cepat.
- intents: topik jawaban. Setiap topik memiliki id unik, priority, any (frasa pemicu), responses (jawaban), dan followUps opsional.
- flows: teks untuk pertanyaan lanjutan dan hasil simulasi.
- durationWords: konversi durasi yang ditulis sebagai kata.

Prioritas lebih besar dipilih jika beberapa topik cocok. Pemicu dicocokkan sebagai kata atau frasa utuh. Jika topik memiliki beberapa responses, jawaban bergantian ketika topik itu diulang. “Yang lain” memakai topik terakhir.

Sesudah mengedit, jalankan **npm run build**. Perintah ini memvalidasi JSON, membuat **chat-demo-data.js**, dan menyalin paket terbaru ke dist/. Jangan edit chat-demo-data.js langsung karena file tersebut dihasilkan dari JSON. Saat memakai npm run dev, data demo dibaca dari JSON pada setiap permintaan file data, jadi cukup muat ulang halaman.

## Privasi dan batas demo

Semua pemrosesan chat berlangsung di browser. Tidak ada panggilan ke endpoint /api/chat atau penyedia AI. Opsi Gunakan ringkasan anggaran & aktivitas hanya membaca angka lokal, tanpa mengirimnya ke luar.

Chat dapat menampilkan saldo, menghitung pembagian uang, dan menjelaskan navigasi. Chat tidak mencatat transaksi, mengubah saldo, atau menyalakan pengingat. Harga dan menu pada respons merupakan contoh. Respons kesehatan bersifat umum dan bukan diagnosis.

Riwayat percakapan hanya ada dalam memori tab; refresh menghapusnya. File integrasi API sebelumnya tetap tersedia untuk pengembangan berikutnya, tetapi tidak digunakan oleh chat demo.

## Pemeriksaan

**npm test** menguji pencocokan topik, format nominal, hitungan anggaran, percakapan lanjutan, fallback, dan ringkasan lokal. **qa/chat-demo/index.html** memuat screenshot serta laporan pengujian browser, termasuk pemeriksaan tanpa internet dan membuka index.html langsung.
