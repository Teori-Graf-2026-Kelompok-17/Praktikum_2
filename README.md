# LAPORAN PRAKTIKUM 2 TEORI GRAF

## Penyelesaian Knight's Tour Menggunakan Backtracking dan Heuristik Warnsdorff

**Kelompok 17 --- Kelas Teori Graf B**

 | No    | Nama                              | NRP          |
 | ----- | --------------------------------- | ------------ |
 | 1     | Muhammad Rivaldi Sholihin         | 5025241188   |
 | 2     | Rafael Mulia Wiratama Simarmata   | 5025241196   |
 | 3     | Aqil Syafiq Dzaky                 | 5025241200   |

------------------------------------------------------------------------

## 1. Pendahuluan

Knight's Tour adalah persoalan pada papan catur yang meminta bidak kuda
mengunjungi seluruh 64 kotak tepat satu kali. Persoalan ini dapat
dimodelkan menggunakan teori graf, dengan setiap kotak sebagai simpul
dan setiap gerakan kuda yang sah sebagai sisi.

Program ini menyelesaikan Knight's Tour menggunakan **Backtracking**
dengan bantuan **heuristik Warnsdorff**. Backtracking digunakan untuk
mencoba pilihan langkah dan kembali ke langkah sebelumnya ketika menemui
jalan buntu. Warnsdorff membantu menentukan urutan kotak yang dicoba
agar pencarian lebih terarah.

Program menyediakan dua jenis solusi: - **Open Tour:** kuda mengunjungi
seluruh kotak satu kali tanpa harus kembali ke posisi awal. - **Closed
Tour:** kuda mengunjungi seluruh kotak satu kali dan kotak terakhir
dapat bergerak kembali ke posisi awal.

## 2. Pemodelan Knight's Tour sebagai Graf

Papan catur 8 × 8 direpresentasikan sebagai graf:
$$
\[ G=(V,E) \]
$$
-   $$\(V\)$$ adalah 64 simpul yang mewakili kotak papan.
-   $$\(E\)$$ adalah sisi yang menghubungkan dua kotak jika kuda dapat
    berpindah secara langsung.

Gerakan kuda berbentuk dua kotak ke satu arah dan satu kotak ke arah
tegak lurus. Dari posisi ((c,r)), kemungkinan perpindahannya adalah:

\[ (`\Delta `{=tex}c,`\Delta `{=tex}r)`\in`{=tex}
{(`\pm1`{=tex},`\pm2`{=tex}),(`\pm2`{=tex},`\pm1`{=tex})} \]

Perpindahan hanya dianggap sah jika posisi tujuan masih berada di dalam
papan.

Program menyimpan hubungan antarkotak menggunakan **adjacency list**.
Daftar ini berisi seluruh kotak yang dapat dicapai oleh kuda dari setiap
posisi. Dengan begitu, algoritma dapat mengambil kandidat gerakan tanpa
menghitung ulang pola gerakan kuda setiap kali melakukan pencarian.

Dalam teori graf, Open Tour berkaitan dengan **lintasan Hamilton**,
sedangkan Closed Tour berkaitan dengan **siklus Hamilton**.

**\[PLACEHOLDER GAMBAR 1 --- Papan catur 8 × 8 dan contoh kemungkinan
gerakan kuda dari satu kotak.\]**

## 3. Algoritma Penyelesaian

### 3.1 Backtracking

Backtracking adalah metode pencarian yang mencoba solusi secara
bertahap. Jika pilihan yang diambil tidak dapat menghasilkan solusi,
algoritma membatalkan pilihan tersebut dan mencoba alternatif lain.

Pada program ini, pencarian menggunakan tiga data utama: - `path`:
menyimpan urutan kotak yang telah dikunjungi. - `visited`: menandai
kotak yang sudah dikunjungi. - `current`: menyimpan posisi kuda saat
ini.

Tahapan Backtracking:

1.  Masukkan posisi awal ke dalam `path` dan tandai sebagai sudah
    dikunjungi.
2.  Cari kotak tetangga yang belum dikunjungi.
3.  Urutkan kandidat menggunakan heuristik Warnsdorff.
4.  Pilih salah satu kandidat, lalu masukkan ke `path`.
5.  Lanjutkan pencarian dari posisi tersebut.
6.  Jika tidak ditemukan solusi dari pilihan itu, hapus pilihan terakhir
    dan tandai kotaknya sebagai belum dikunjungi.
7.  Coba kandidat berikutnya sampai ditemukan solusi atau semua pilihan
    habis.

Proses kembali ke pilihan sebelumnya inilah yang disebut *backtracking*.

### 3.2 Heuristik Warnsdorff

Warnsdorff merupakan heuristik untuk menentukan urutan kandidat gerakan
kuda. Aturannya adalah **mendahulukan kotak yang memiliki jumlah pilihan
gerakan lanjutan paling sedikit**.

Untuk setiap kandidat, program menghitung jumlah tetangga yang belum
dikunjungi:

\[ d(v)=\|{u`\in `{=tex}Adj(v)`\mid `{=tex}visited\[u\]=false}\| \]

Kandidat dengan nilai (d(v)) paling kecil akan dicoba terlebih dahulu.

Contoh sederhana:

  Kandidat     Jumlah langkah lanjutan
  ---------- -------------------------
  A                                  5
  B                                  2
  C                                  3

Urutan yang dicoba adalah B, C, lalu A.

Tujuannya adalah mengunjungi kotak yang memiliki pilihan terbatas lebih
awal, sehingga tidak tertinggal dan sulit dijangkau pada akhir
pencarian.

Warnsdorff hanya membantu mengurutkan pilihan, bukan menjamin solusi.
Jika pilihan pertama gagal, Backtracking tetap akan mencoba pilihan
lainnya.

### 3.3 Pengurutan Saat Nilai Sama

Jika beberapa kandidat memiliki jumlah langkah lanjutan yang sama,
program menggunakan nilai pseudo-random dengan seed untuk menentukan
urutannya. Penggunaan seed membuat urutan tersebut dapat diulang untuk
parameter yang sama.

Program juga membatasi pencarian dengan jumlah percobaan dan jumlah node
agar proses tidak berjalan tanpa batas. Batas bawaan implementasi adalah
24 percobaan dan 2.000.000 node per percobaan.

## 4. Alur Kerja Program

Secara sederhana, proses pencarian berjalan sebagai berikut:

``` text
Mulai
  |
Pilih posisi awal dan jenis tour
  |
Tandai posisi awal sebagai dikunjungi
  |
Apakah semua 64 kotak sudah dikunjungi?
  | Tidak
Cari tetangga yang belum dikunjungi
  |
Urutkan kandidat dengan Warnsdorff
  |
Pilih kandidat dan lanjutkan pencarian
  |
Apakah cabang menghasilkan solusi?
  | Tidak
Batalkan langkah terakhir (Backtracking)
  |
Coba kandidat berikutnya
  |
Jika semua kotak dikunjungi:
  |
Open Tour? ---- Ya ----> Solusi ditemukan
  |
  Tidak
  |
Apakah kotak terakhir terhubung ke awal?
  | Ya
Solusi Closed Tour ditemukan
  |
Selesai
```

Pada implementasi, proses pencarian utama berada di `js/solver.js`.
Fungsi `buildAdjacencyList()` membentuk daftar tetangga,
`countAvailableMoves()` menghitung langkah lanjutan, dan fungsi
pencarian rekursif mencoba serta membatalkan langkah.

**\[PLACEHOLDER GAMBAR 2 --- Screenshot tampilan program saat pengguna
memilih posisi awal kuda.\]**

## 5. Validasi dan Pengujian

Program memeriksa hasil pencarian menggunakan fungsi
`validateKnightTour()`. Pemeriksaan meliputi:

1.  Rute berisi tepat 64 posisi.
2.  Posisi pertama sesuai dengan posisi awal yang dipilih.
3.  Tidak ada kotak yang dikunjungi lebih dari satu kali.
4.  Setiap perpindahan antarposisi merupakan gerakan kuda yang sah.
5.  Untuk Closed Tour, kotak terakhir harus dapat terhubung kembali ke
    kotak awal.

Pengujian otomatis tersedia pada `tests/solver.test.js` dan dapat
dijalankan dengan:

``` bash
npm test
```

Empat kasus yang diuji adalah:

  Posisi awal   Jenis Tour
  ------------- -------------
  A1            Open Tour
  D4            Open Tour
  H8            Closed Tour
  E4            Closed Tour

**\[PLACEHOLDER GAMBAR 3 --- Screenshot terminal yang menunjukkan hasil
`npm test` berhasil.\]**

## 6. Hasil Visualisasi

Program menyediakan tiga cara untuk melihat hasil pencarian:

1.  **Mode angka:** setiap kotak menampilkan urutan kunjungan dari 0
    sampai 63.
2.  **Mode iterasi:** pengguna dapat melihat perpindahan kuda langkah
    demi langkah.
3.  **Mode garis:** posisi-posisi yang dilalui kuda dihubungkan untuk
    memperlihatkan bentuk rute.

Ketiga tampilan tersebut menggunakan rute hasil algoritma yang sama.
Visualisasi tidak melakukan pencarian ulang, melainkan menampilkan hasil
yang telah diperoleh solver.

**\[PLACEHOLDER GAMBAR 4 --- Screenshot hasil mode angka, dengan urutan
0--63.\]**

**\[PLACEHOLDER GAMBAR 5 --- Screenshot mode iterasi yang memperlihatkan
posisi kuda pada salah satu langkah.\]**

**\[PLACEHOLDER GAMBAR 6 --- Screenshot mode garis yang memperlihatkan
hubungan urutan langkah kuda.\]**

## 7. Analisis Singkat

Jumlah simpul pada graf adalah 64 dan setiap simpul memiliki paling
banyak 8 tetangga. Backtracking dapat mencoba banyak kemungkinan urutan
gerakan. Dalam kasus terburuk, jumlah kemungkinan pencarian dapat
meningkat sangat besar.

Warnsdorff membantu mengurangi pencarian yang tidak perlu dengan
mendahulukan kotak yang memiliki pilihan lanjutan lebih sedikit. Namun,
heuristik ini tidak menghilangkan kemungkinan jalan buntu. Karena itu,
Backtracking tetap diperlukan untuk membatalkan pilihan yang gagal.

Kebutuhan ruang digunakan untuk menyimpan adjacency list, penanda
`visited`, urutan `path`, dan pemanggilan rekursif. Untuk (V) simpul dan
(E) sisi, kebutuhan ruang struktur graf dan pencarian adalah (O(V+E)).
Karena derajat maksimum graf ini adalah 8, kebutuhan tersebut dapat
disederhanakan menjadi (O(V)).

## 8. Kesimpulan

Knight's Tour dapat direpresentasikan sebagai persoalan lintasan atau
siklus Hamilton pada graf gerakan kuda. Program menyelesaikannya
menggunakan Backtracking yang dibantu heuristik Warnsdorff.

Backtracking memungkinkan program mencoba beberapa kemungkinan dan
kembali ketika menemukan jalan buntu. Sementara itu, Warnsdorff
mengutamakan kotak dengan jumlah langkah lanjutan paling sedikit agar
pencarian lebih terarah. Hasil pencarian kemudian divalidasi untuk
memastikan seluruh kotak dikunjungi tepat satu kali dan setiap
perpindahan sesuai aturan gerakan kuda.

Dengan pemisahan antara solver dan visualisasi, proses algoritma dapat
dipelajari tanpa tercampur dengan kode tampilan web.

## Referensi

1.  P. J. Warnsdorff, *Des Räthsel der Springer-tour auf dem
    Schachbrete*, 1823.
2.  Materi perkuliahan Teori Graf, Kelas Teori Graf B.
3.  Kode sumber program Knight's Tour, khususnya `js/solver.js` dan
    `tests/solver.test.js`.
