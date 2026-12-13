# Aset SEPIRING — seluruh slot sudah terisi

Tidak ada aset tambahan yang wajib disiapkan untuk menjalankan demo. Konfigurasi ada pada ASSETS di data.js. Aset final berada di assets/ dan turut disalin ke dist/assets/ oleh proses build.

## Aset yang digunakan

| Berkas | Pemakaian | Asal |
| --- | --- | --- |
| assets/logo-light.svg | Pembuka | SVG rekreasi logo hijau muda berdasarkan referensi |
| assets/logo-dark.svg | Pengaturan selesai, header, favicon | SVG rekreasi logo hijau tua berdasarkan referensi |
| assets/salad.svg | Sapaan beranda | SVG ilustrasi salad berdasarkan referensi |
| assets/mascot-happy.svg | Pengeluaran dan check-in tersimpan | SVG maskot piring tersenyum berdasarkan referensi |
| assets/mascot-sad.svg | Detail mitra dan respons hari berat | SVG maskot piring berdasarkan referensi |
| assets/menu-telur-final.webp | Rekomendasi, pencarian, detail menu, rencana makan | Foto hasil generasi, komposisi mengacu screenshot |
| assets/menu-pecel-final.webp | Pencarian, detail menu, rencana makan | Foto hasil generasi, komposisi mengacu screenshot |
| assets/menu-ayam-final.webp | Pencarian, detail menu, rencana makan | Foto hasil generasi, komposisi mengacu screenshot |
| assets/resep-telur.webp | Daftar dan detail resep telur | Foto hasil generasi |
| assets/resep-pecel.webp | Daftar dan detail resep pecel | Foto hasil generasi |
| assets/resep-ayam.webp | Daftar dan detail resep ayam | Foto hasil generasi |
| assets/open-sans-400.ttf, 600, 700, 800 | Tipografi | Google Fonts, Open Sans, lisensi OFL terlampir di assets/OpenSans-OFL.txt |

Semua foto final dioptimalkan menjadi WebP berlebar 1000 piksel. Ikon navigasi dan gelombang dibuat sebagai SVG di HTML/JavaScript. Tidak ada URL gambar sementara atau layanan eksternal yang diperlukan ketika demo dibuka.

## Pencarian gambar internet

Pencarian dilakukan untuk nasi telur/sayur, nasi pecel, dan nasi ayam dengan piring hitam. Foto kandidat berhasil diunduh dari [Arise](https://www.arise-app.com/pt/prato/Prato-feito-com-ovo-frito%2C-arroz-e-salada), [World Food](https://world.food/recipes/indonesia/nasi-pecel), dan [Detik Food](https://food.detik.com/info-kuliner/d-7470490/5-tempat-makan-indonesia-ini-jadi-favorit-warga-lokal-di-malaysia). Kandidat tidak memiliki komposisi yang sama dengan screenshot. Foto final kemudian dibuat ulang agar lebih mendekati letak nasi, lauk, piring, dan latar. Kandidat internet tidak dipakai pada halaman atau paket hosting.

## Prompt generasi final

Tool: **image_gen bawaan**, bukan CLI/API mandiri. Enam foto dibuat terpisah. Berikut prompt final yang digunakan; keluaran PNG asli tetap disimpan di direktori generated_images milik Codex, sedangkan salinan WebP untuk website ada di paths pada tabel.

### menu-telur-final.webp

Natural professional food photography, landscape 3:2. A large white round dinner plate on a dark brown wooden tabletop, close overhead view at 50 degrees. A compact cylindrical dome of steamed white rice sprinkled with a few fried shallots on the right half, colorful Indonesian cooked vegetables with orange-red sambal and egg side dish on left half, small scattering of golden fried peanuts at top left. Silver fork and spoon together resting diagonally on the plate upper right, handles pointing right. Crop plate at lower and left edges. Simple everyday nasi telur Indonesian warung meal. No text, no watermark. Realistic, not stylized.

### menu-pecel-final.webp

Professional natural food photograph, landscape 3:2. Indonesian nasi pecel on an oval white plate on light grey white marble tabletop with diagonal grey veins. Overhead view at 60 degrees, plate slightly tilted diagonally. Compact white rice mound in center, rich textured brown peanut sauce on cooked green vegetables along left and lower half, three fresh cucumber slices across top, half boiled egg with yellow yolk near upper right. Small golden fried tempeh side bottom right. Whole plate visible, bright white cool daylight background. No text, no watermark.

### menu-ayam-final.webp

Professional natural Indonesian food photography, wide landscape 3:2. Dark charcoal matte tabletop. Main light grey rectangular ceramic platter in lower right foreground holding one golden fried chicken leg on left, a large rectangular slice of fried tofu on right, some pale cabbage behind, a small portion of red-orange chopped sambal in front. A separate shallow white round bowl with a dome of steamed white rice behind at upper left, slightly out of focus. A separate small white saucer of bright red sambal at far lower left. Camera 45 degrees above table, dark background, soft side light. No rice on main platter. No text, no watermark.

### resep-telur.webp

Editorial natural food photography, wide landscape image, close-up of a rustic light grey round ceramic dinner plate on brown wooden table, viewed 45 degrees from above. On the plate a dome mound of white steamed rice at upper middle, crispy sunny-side-up fried egg with glossy golden yolk on left, vibrant sauteed green beans and carrot strips covering right half. Match Indonesian economical home meal. Bright soft daylight, realistic food textures, no text, no labels, no utensils over food, no watermark, appetizing simple plating. Plate fills frame and crops slightly at sides. Horizontal 3:2 composition.

### resep-pecel.webp

Editorial natural food photography, wide landscape close-up of Indonesian nasi pecel on rustic round light grey ceramic plate on brown wooden table, viewed 45 degrees from above. Small white rice mound rear left, fresh blanched deep green spinach and long beans front left and pale bean sprouts on right, thick textured light brown peanut sauce drizzled across all the vegetables. No eggs, no meat, no cracker. Bright soft daylight, realistic food texture, plate fills frame. No text, no watermark. Horizontal 3:2 composition.

### resep-ayam.webp

Editorial natural food photography, wide landscape close-up of healthy Indonesian home meal on a rustic round light grey ceramic dinner plate on wooden table, viewed 45 degrees from above. White rice dome at rear left, five pale ivory slices of poached chicken breast fanned across lower left, large assortment of bright green broccoli, green beans and orange carrot slices on right half. Soft bright natural daylight. Plate fills frame and crops slightly at sides. No sauce, no text, no labels, no watermark. Horizontal 3:2 composition.

## Batas kesamaan

Foto final, logo, maskot, salad, dan font merupakan rekreasi berdasarkan screenshot, bukan ekspor asli Figma. Layout telah diperiksa pada beberapa ukuran layar; identik 100% terhadap file desain belum dapat diverifikasi tanpa akses metadata/aset aslinya. Semua aset dapat diganti secara terpusat melalui ASSETS pada data.js jika ekspor asli tersedia nanti.
