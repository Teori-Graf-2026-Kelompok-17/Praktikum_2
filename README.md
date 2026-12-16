# Knight's Tour — Algorithm Visualizer

Aplikasi web interaktif untuk menyelesaikan persoalan **Knight's Tour** pada papan catur 8 × 8. Pengguna dapat memilih kotak awal kuda, menentukan jenis perjalanan, lalu melihat hasilnya melalui tiga mode visualisasi.

## Fitur

- **Input posisi awal:** pilih salah satu dari 64 kotak (A1 sampai H8) melalui dropdown atau langsung klik kotak pada papan.
- **Open Tour:** kuda mengunjungi seluruh 64 kotak tepat satu kali. Kotak terakhir bebas, tidak harus terhubung kembali ke kotak awal.
- **Closed Tour:** kuda mengunjungi seluruh 64 kotak tepat satu kali dan kotak terakhir harus dapat ditempuh kembali ke kotak awal dengan satu gerakan kuda.
- **Mode Angka:** menampilkan urutan kunjungan dari 0 sampai 63.
- **Mode Per Iterasi:** memperlihatkan rute secara bertahap dengan tombol pertama, sebelumnya, play/pause, berikutnya, terakhir, slider, dan pengaturan kecepatan.
- **Mode Garis Rute:** menghubungkan semua kotak sesuai urutan kunjungan. Closed Tour juga menampilkan garis penutup menuju kotak awal.
- **Validasi solusi:** hasil diperiksa agar mencakup 64 kotak unik dan setiap gerak berurutan merupakan gerak kuda yang sah.
- **Web Worker:** proses pencarian berjalan di thread terpisah agar tampilan tidak terhenti selama algoritma bekerja.

## Cara menjalankan

Aplikasi tidak memerlukan framework, package manager, maupun instalasi library JavaScript. Karena menggunakan JavaScript ES Module dan Web Worker, aplikasi **harus** dibuka melalui server lokal. Membuka `index.html` langsung dengan klik dua kali (`file://`) akan membuat JavaScript tidak dimuat dengan benar dan kotak papan tidak dapat diklik.

### Opsi 1 — Launcher Windows (paling mudah)

1. Ekstrak ZIP proyek.
2. Buka folder `knights-tour`.
3. Klik dua kali file `start.bat`.
4. Jendela terminal akan menjalankan server lokal dan browser akan membuka aplikasi di `http://localhost:8000`.
5. Biarkan jendela terminal tetap terbuka selama aplikasi digunakan. URL akan ditampilkan di terminal dan browser dibuka otomatis.
6. Untuk menghentikan server, tekan `Ctrl + C` pada jendela terminal.

Launcher ini memerlukan Python yang tersedia melalui perintah `py` atau `python`. Server memilih port kosong secara otomatis (bukan selalu port 8000), sehingga tidak akan salah membuka proyek lain yang kebetulan sedang memakai port 8000.

### Opsi 2 — Visual Studio Code Live Server

1. Ekstrak folder proyek.
2. Buka folder `knights-tour` di Visual Studio Code.
3. Pasang ekstensi **Live Server** bila belum tersedia.
4. Klik kanan `index.html`, lalu pilih **Open with Live Server**.
5. Aplikasi akan terbuka pada browser.

### Opsi 3 — Python

Pastikan Python telah terpasang, lalu buka terminal pada folder proyek dan jalankan:

```bash
python -m http.server 8000
```

Buka `http://localhost:8000` di browser. Pastikan terminal berada di folder `knights-tour` sebelum menjalankan perintah agar server menyajikan folder yang benar. Jika port 8000 sedang digunakan, pilih port lain, misalnya `8001`, dengan menjalankan `python -m http.server 8001`.

Untuk Windows, perintah `py -m http.server 8000` juga dapat digunakan.

## Cara menggunakan

1. Pilih posisi awal kuda di dropdown, atau klik kotak langsung pada papan catur.
2. Pilih **Open Tour** atau **Closed Tour**.
3. Tekan **Cari rute**. Program akan menjalankan solver dan memvalidasi hasilnya.
4. Pilih tab **Angka**, **Per iterasi**, atau **Garis rute**.
5. Pada mode Per iterasi, gunakan kontrol playback atau geser slider untuk menelusuri langkah 0–63.
6. Ubah posisi awal atau jenis tur untuk melakukan pencarian baru.

Koordinat menggunakan notasi catur: kolom A–H dari kiri ke kanan dan baris 1–8 dari bawah ke atas. Dengan demikian, indeks internal 0 merepresentasikan A1, sedangkan indeks 63 merepresentasikan H8.

## Struktur folder

```text
knights-tour/
├── index.html
├── README.md
├── package.json
├── tests/
│   └── solver.test.js
├── css/
│   └── style.css
└── js/
    ├── main.js
    ├── board.js
    ├── solver.js
    ├── solver.worker.js
    └── visualization.js
```

### Tanggung jawab setiap file

| File | Tanggung jawab |
|---|---|
| `index.html` | Struktur halaman, panel konfigurasi, papan, tab mode, kontrol animasi, dan peringatan saat file dibuka langsung. |
| `start.bat` | Menjalankan launcher Python pada Windows. |
| `start_server.py` | Menjalankan server lokal dari direktori proyek ini pada port kosong dan membuka URL yang benar. |
| `css/style.css` | Tata letak, warna, responsivitas, dan animasi transisi antarmuka. |
| `js/main.js` | Mengelola state aplikasi, event pengguna, komunikasi dengan Worker, dan pembaruan tampilan. |
| `js/board.js` | Membuat papan catur 8 × 8, mengubah koordinat kotak, dan menampilkan nomor/posisi kuda. |
| `js/solver.js` | Implementasi algoritma Knight's Tour, daftar gerakan legal, heuristik, backtracking, dan validasi rute. |
| `js/solver.worker.js` | Menjalankan solver di Web Worker dan mengirim hasil pencarian ke halaman utama. |
| `js/visualization.js` | Menggambar garis rute dan penanda awal/akhir menggunakan SVG. |
| `tests/solver.test.js` | Pengujian solver untuk beberapa posisi awal dan kedua jenis tur. |
| `package.json` | Menyediakan perintah test dan server lokal; tidak memiliki dependency eksternal. |

## Penjelasan algoritma

### 1. Pemodelan papan sebagai graf

Papan 8 × 8 dimodelkan sebagai graf dengan 64 simpul. Setiap simpul mewakili satu kotak catur. Sisi menghubungkan dua simpul apabila kuda dapat berpindah secara legal di antara keduanya.

Kuda bergerak dengan pola `(±2, ±1)` atau `(±1, ±2)`. Program terlebih dahulu membuat **adjacency list**, yaitu daftar kotak yang dapat dicapai dari setiap kotak. Daftar ini dipakai berulang kali saat pencarian sehingga gerakan legal tidak perlu dihitung ulang dari awal.

### 2. Backtracking

Backtracking membangun rute secara bertahap:

1. Masukkan kotak awal ke dalam rute dan tandai sebagai telah dikunjungi.
2. Ambil daftar kotak tetangga yang legal dan belum pernah dikunjungi.
3. Coba salah satu kandidat, tambahkan ke rute, lalu lanjutkan pencarian secara rekursif.
4. Jika kandidat tersebut membuat pencarian buntu, hapus kandidat dari rute dan tandai kembali sebagai belum dikunjungi. Proses kembali ke pilihan sebelumnya ini disebut **backtracking**.
5. Pencarian berhasil ketika panjang rute mencapai 64 kotak dan syarat jenis tur terpenuhi.

Dengan mekanisme tersebut, satu kotak tidak akan dikunjungi dua kali karena setiap kandidat diperiksa menggunakan array `visited`.

### 3. Heuristik Warnsdorff

Backtracking murni dapat mencoba banyak urutan gerakan. Untuk mengarahkan pencarian, program menggunakan **aturan Warnsdorff**: kandidat langkah diurutkan berdasarkan banyaknya gerakan lanjutan yang masih tersedia dari kotak kandidat tersebut.

Kandidat dengan jumlah pilihan lanjutan paling sedikit dicoba terlebih dahulu. Intuisinya adalah menyelesaikan kotak yang memiliki pilihan terbatas lebih awal, sehingga risiko meninggalkan kotak sulit dijangkau di akhir perjalanan dapat dikurangi.

Heuristik ini hanya menentukan **urutan percobaan**, bukan menghapus kandidat. Jika pilihan yang diutamakan ternyata gagal, Backtracking tetap mencoba kandidat lain. Tie-break acak yang dapat direproduksi membantu menghasilkan urutan pencarian berbeda pada percobaan ulang.

### 4. Perbedaan Open Tour dan Closed Tour

- **Open Tour:** setelah semua 64 kotak dikunjungi, pencarian dinyatakan berhasil.
- **Closed Tour:** setelah semua 64 kotak dikunjungi, program juga memeriksa apakah kotak terakhir memiliki hubungan gerak kuda dengan kotak awal. Jika tidak, jalur tersebut ditolak dan pencarian melakukan backtracking.

Perhatikan bahwa pada Closed Tour, gerakan kembali ke kotak awal merupakan sisi penutup perjalanan; kotak awal tidak dihitung sebagai kunjungan kedua.

### 5. Validasi hasil

Sebelum dikirim ke halaman utama, program memeriksa bahwa:

1. Panjang rute tepat 64.
2. Posisi pertama sesuai dengan input pengguna.
3. Semua kotak dalam rute berbeda (tidak ada kotak yang dikunjungi berulang).
4. Setiap dua kotak berurutan terhubung oleh gerakan kuda yang legal.
5. Untuk Closed Tour, kotak terakhir juga terhubung dengan kotak awal.

## Catatan implementasi

- Algoritma pencarian berada di `solver.js` agar dapat dibaca dan diuji terpisah dari antarmuka.
- Batas jumlah percobaan dan node pencarian disediakan sebagai pengaman agar pencarian tidak berjalan tanpa batas. Jika batas tercapai tanpa solusi, aplikasi menampilkan pesan dan pengguna dapat mencoba pencarian kembali.
- Warnsdorff adalah heuristik, bukan jaminan bahwa setiap cabang pertama akan menghasilkan solusi. Karena itu, implementasi tetap memakai backtracking dan beberapa urutan tie-break.
- Kompleksitas terburuk persoalan Knight's Tour bersifat eksponensial untuk pencarian backtracking. Heuristik membantu mengurangi ruang pencarian pada praktiknya, tetapi tidak mengubah kompleksitas terburuk tersebut.

## Pengujian otomatis

Pengujian solver menggunakan Node.js dan modul `node:assert` bawaan, tanpa memasang dependency tambahan. Jalankan dari folder proyek:

```bash
npm test
```

Atau jalankan langsung dengan `node tests/solver.test.js`.

## Pengujian manual yang disarankan

Coba beberapa kombinasi berikut:

| Posisi awal | Jenis tur | Pemeriksaan |
|---|---|---|
| A1 | Open Tour | 64 angka unik dari 0 hingga 63. |
| D4 | Open Tour | Rute dimulai dari D4 dan semua perpindahan legal. |
| H8 | Closed Tour | Rute dimulai dari H8 dan langkah terakhir dapat kembali ke H8. |
| E4 | Closed Tour | Garis penutup terlihat pada mode Garis Rute. |

Pada semua pengujian, pastikan jumlah kotak yang dikunjungi adalah 64 dan tidak ada kotak yang muncul dua kali.
