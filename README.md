# SEPIRING — demo responsif

Website dengan HTML, CSS, dan JavaScript murni. Tanya AI saat ini berupa demo otomatis berbasis JSON, tanpa API key atau backend AI. Android menjadi acuan utama; desktop memakai header navigasi, grid, dan konten dua kolom. Semua font, gambar, ikon, dan ilustrasi yang dipakai berada di proyek, tanpa hotlink atau API gambar saat dijalankan.

## Menjalankan

1. Buka terminal pada folder ini.
2. Jalankan **npm run dev** (Node.js 22+ diperlukan, tidak perlu npm install).
3. Buka **http://127.0.0.1:4173**.

File index.html juga dapat dibuka langsung. Server lokal lebih disarankan agar penyimpanan browser dan pemuatan aset konsisten.

## Hosting demo

Jalankan **npm run build**, lalu unggah **isi folder dist/** ke hosting statis, misalnya melalui unggah manual pada hosting pilihanmu. Seluruh fitur demo, termasuk jawaban chat JSON, berjalan tanpa backend AI dan tanpa API key. Lihat **AI-SETUP.md** untuk mengubah katalog jawaban. File index.html berada tepat di root dist. Rute menggunakan hash (#), sehingga tidak memerlukan aturan rewrite server. Konfigurasi Vercel tersedia di vercel.json: preset Other, build npm run build, output dist.

## Tanya AI — demo JSON

Tombol kecil di kanan bawah membuka chat dengan 30 topik jawaban otomatis dari **chat-demo.json**. Tersedia sapaan, ide menu, panduan fitur, serta simulasi anggaran dengan percakapan lanjutan. Respons dibuat lokal; tampilan chat menggunakan nama SEPIRING dan petunjuk percakapan tanpa label teknis. Pertanyaan cepat, indikator menunggu, batal, coba lagi, dan hapus percakapan tetap tersedia. Ringkasan aplikasi hanya dipakai jika checkbox diaktifkan dan tidak dikirim ke luar.

Chat bekerja lewat hosting statis dan saat index.html dibuka langsung. Setelah halaman dimuat, chat juga dapat menjawab tanpa internet. Edit JSON lalu jalankan npm run build untuk memperbarui data bawaan dan dist/. Petunjuk lengkap ada di **AI-SETUP.md**.

## Alur yang tersedia

- Pembuka, atur anggaran, pengaturan selesai, dan beranda.
- Cari makan, filter harga / jenis / jarak / urutan, hasil pencarian, tiga detail menu, serta peta ilustratif mitra dengan pin, jalur contoh, zoom, dan tampilan diperbesar.
- Tiga resep dengan tab Cara masak (kiri) dan Bahan (kanan). Checklist bahan dan langkah memasak, indikator progres, serta mulai ulang langkah; progres tersimpan per resep.
- Anggaran mingguan (7 hari), bulanan (30 hari), atau durasi 1–365 hari dengan tanggal mulai. Catat nama pembelian, nominal, tanggal, kategori Makan / Minuman / Belanja bahan, serta catatan opsional. Semua catatan bisa dicari, difilter, diedit, dan dihapus. Rekap mingguan / bulanan / periode aktif memuat total, jumlah pembelian, rata-rata, pembelian terbesar, grafik harian yang bisa diklik, pembagian kategori, dan unduhan CSV. Tidak ada fitur pemasukan.
- Check-in suasana hati langsung pada Beranda dan Aktivitas. Aktivitas memiliki jadwal makan 1–6 kali sehari dengan nama dan jam yang dapat diubah, serta penghitung gelas air. Tab Gerak menyediakan Tambah aktivitas untuk nama olahraga, kategori bebas (misalnya gym, jalan sore, atau silat), jam WITA, durasi 1–600 menit, dan catatan opsional. Aktivitas bisa diedit, dihapus dengan konfirmasi, dan ditandai selesai. Aktivitas baru langsung tersimpan bila ditambah dari tab Gerak; perubahan melalui Jadwal sehat diterapkan dengan Simpan jadwal sehat. Interval dan rentang pengingat minum, ukuran gelas, serta target air tetap bisa disesuaikan. Jadwal lama dimigrasikan dengan mempertahankan jam, durasi, dan status selesai. Status harian dan check-in tersimpan menurut tanggal WITA.
- Profil, edit profil, preferensi makanan, notifikasi dan penanda dibaca, pengingat, privasi/data, unduhan JSON, hapus data dengan konfirmasi, dan bantuan.

## Keadaan awal demo

Anggaran awal Rp300.000, empat transaksi contoh berjumlah Rp90.000, sisa Rp210.000, tujuh hari tersisa. Transaksi contoh memakai 8–11 Desember 2026 sesuai screenshot; riwayat 7/30 hari dihitung terhadap tanggal perangkat saat ini dalam zona WITA. Durasi awal 10 hari menggambarkan tiga hari yang telah berjalan. Perkiraan harian setelah transaksi = saldo tersisa ÷ hari tersisa.

Mencatat Rp12.000 menghasilkan Rp198.000 dan Rp28.286 per hari. Mengedit atau menghapus catatan memperbarui saldo. Catatan contoh maupun baru bisa dibuka, diedit, dan dihapus. Saat membuat periode anggaran baru, hanya transaksi dalam rentang tanggal itu yang mengurangi saldo; transaksi di luar periode tetap tersedia di riwayat dan rekap. Anggaran baru tidak menghapus catatan lama. Data demo versi ini menggunakan kunci localStorage **sepiring.demo.v2**.

Nama, preferensi, pengingat, check-in, dan pengeluaran disimpan pada browser perangkat yang sama. Tidak ada login atau sinkronisasi antarperangkat. Pengingat berjalan sebagai pesan di dalam aplikasi ketika halaman terbuka/aktif, pada rentang 10 menit setelah jadwal dan sekali per jadwal per hari. Tidak ada push notification saat browser ditutup; fitur tersebut memerlukan layanan push/backend. Target air dan gerak adalah pilihan pribadi yang bisa diubah. Lokasi, jarak, mitra, dan menu adalah contoh; peta berupa ilustrasi interaktif, tanpa GPS atau rute nyata. Tidak ada pemesanan atau pembayaran. Jam, baterai, Wi-Fi, dan indikator sinyal sistem tidak ditampilkan di website.

## Aset dan ketepatan visual

Lihat **ASET-DIBUTUHKAN.md** untuk pemetaan aset, sumber pencarian, dan prompt generasi. Semua slot visual telah terisi; website tidak lagi menggunakan gambar placeholder. Foto final direka ulang agar komposisinya mendekati screenshot; logo, maskot, salad, gelombang, dan ikon dibuat sebagai SVG. Foto, ilustrasi, dan tipografi bukan ekspor asli Figma. Koneksi Figma masih terhalang kuota, sehingga identik 100% dengan file Figma tidak dapat dinyatakan.

## Tampilan dan interaksi

Tipografi judul dan angka menyesuaikan layar HP mulai 320 piksel. Perpindahan halaman memakai fade, gerakan naik dan zoom tipis, kartu muncul bertahap, indikator navigasi bergeser, dan tombol/kartu merespons sentuhan serta hover. Dialog memiliki transisi buka/tutup. Gerakan mengikuti preferensi reduced motion perangkat. Posisi scroll dikembalikan saat kembali ke halaman sebelumnya; mengganti filter atau mencentang kebiasaan tidak melempar pengguna ke atas halaman.

## Akses aksi utama

Di HP, Catat pembelian dan Rekap pada Anggaran selalu tersedia di atas navigasi bawah. Ubah anggaran, Riwayat, dan Rencana makan berada dekat saldo. Tombol Simpan/Terapkan pada formulir dan aksi utama detail menu juga tetap terjangkau; ruang konten menyesuaikan tinggi tombol agar bagian terakhir tetap bisa dibaca. Di desktop, aksi Anggaran berada tepat di bawah kartu saldo.

Aktivitas dibagi melalui tombol Makan, Minum, dan Gerak. Jadwal makan langsung tampil sebagai panel awal; kategori lain dibuka di halaman yang sama. Check-in tetap inline. Aksi cepat Beranda dipindahkan sebelum kartu check-in. Informasi rinci tetap dapat digulir. Lihat **qa/navigation-review/index.html** untuk screenshot dan pemeriksaan revisi ini.

## Pemeriksaan

Buka **qa/index.html** untuk galeri tangkapan layar. **qa/layout-audit.json** memuat hasil pemeriksaan 31 rute pada lebar 320, 360, 375, 390, 412, 768, dan 1440 piksel pada revisi tipografi dan animasi. **qa/report.json** mencatat pengujian revisi sebelumnya. Pemeriksaan fitur terbaru (peta, tab resep, ledger, rekap, dan jadwal sehat) ada pada **qa/fitur-baru/index.html**, termasuk hasil 203 pemeriksaan layout dan skenario interaksi pada **qa/fitur-baru/report.json**.

Pengujian dilakukan pada browser Microsoft Edge otomatis dengan viewport seluler dan sentuhan, bukan Android fisik. Halaman panjang, seperti detail resep, dapat digulir; navigasi bawah tetap tersedia. Folder qa dan aset kandidat yang tidak digunakan tidak dimasukkan ke dist.

Pemeriksaan chat JSON terbaru: **qa/chat-demo/index.html** dan **qa/chat-demo/report.json**. Jalankan **npm test** untuk pengujian respons demo. Laporan API lama tersimpan terpisah dan bukan mode aktif saat ini.

## Instal sebagai aplikasi (PWA)

Buka alamat HTTPS hasil deployment di Chrome Android. Gunakan tombol Instal di Beranda saat ditawarkan browser, atau Profil → Instal SEPIRING. Jika prompt otomatis belum tersedia, buka menu ⋮ Chrome → Instal aplikasi / Tambahkan ke layar utama. Buka dari ikon SEPIRING agar tampil sebagai aplikasi tanpa address bar (display standalone). Chrome menentukan kapan prompt tersedia, sehingga tombol instal Beranda tidak selalu muncul pada kunjungan pertama. Profil tetap menyediakan petunjuk.

Manifest, ikon PNG 192/512 dan maskable, serta service worker disertakan dalam dist. Pemasangan memerlukan persetujuan pengguna; website tidak memasang aplikasi otomatis. Dukungan instal di browser/perangkat lain mengikuti menu browser masing-masing. Di iPhone gunakan Safari → Bagikan → Tambahkan ke Layar Utama. Membuka file index.html langsung tetap didukung untuk demo, tetapi instal/offline app shell membutuhkan HTTPS atau localhost.

Setelah pemuatan pertama dan cache selesai, seluruh halaman demo, aset, dan chat JSON dapat dibuka ulang tanpa internet. Data catatan tetap di localStorage perangkat tersebut. Ini tidak menambah sinkronisasi atau notifikasi latar belakang. Cache hanya menyimpan file aplikasi yang diizinkan, bukan endpoint API atau situs luar. Build menghasilkan versi cache dari hash konten; pembaruan menunggu semua jendela/tab SEPIRING lama ditutup, lalu berlaku pada pembukaan berikutnya, tanpa memuat ulang formulir yang sedang diedit.
