# LAPORAN PRAKTIKUM-2 TEORI GRAF

## Penyelesaian Knight's Tour Menggunakan Backtracking dan Heuristik Warnsdorff

**Kelompok 17 --- Kelas Teori Graf B**

| Nama | NRP | 
|-------|-----|
| Muhammad Rivaldi Sholihin | 5025241188 | 
| Rafael Mulia Wiratama Simarmata  | 5025241196 |
| Aqil Syafiq Dzaky | 5025241200 |

------------------------------------------------------------------------

## Abstrak

Knight's Tour merupakan persoalan pada papan catur yang meminta sebuah
bidak kuda mengunjungi setiap kotak tepat satu kali. Laporan ini
membahas penyelesaian Knight's Tour pada papan berukuran 8 × 8
menggunakan algoritma Backtracking yang urutan kandidat langkahnya
diarahkan oleh heuristik Warnsdorff. Papan dimodelkan sebagai graf
dengan 64 simpul, sedangkan sisi menyatakan perpindahan kuda yang sah.
Program mendukung Open Tour dan Closed Tour serta menyediakan
visualisasi urutan kunjungan. Fokus pembahasan laporan adalah pemodelan
graf, mekanisme pencarian, penerapan heuristik, validasi rute, dan
analisis kompleksitas.

**Kata kunci:** Knight's Tour, teori graf, Hamiltonian path, Hamiltonian
cycle, Backtracking, Warnsdorff.

## 1. Pendahuluan

### 1.1 Latar Belakang

Teori graf mempelajari objek yang terdiri atas simpul (vertex) dan sisi
(edge) yang menghubungkan pasangan simpul. Banyak persoalan dapat
direpresentasikan sebagai graf, termasuk persoalan lintasan pada papan
catur.

Knight's Tour adalah persoalan mencari urutan perpindahan bidak kuda
sehingga seluruh kotak papan catur dikunjungi tepat satu kali. Persoalan
ini berkaitan dengan pencarian lintasan Hamilton karena setiap simpul
pada graf harus dikunjungi satu kali. Jika lintasan juga kembali ke
simpul awal melalui satu sisi, rute tersebut merupakan siklus Hamilton.

Pencarian seluruh kemungkinan urutan langkah secara naif dapat
berkembang sangat besar. Oleh karena itu, program ini menggunakan
Backtracking untuk membangun dan membatalkan pilihan, serta heuristik
Warnsdorff untuk menentukan urutan kandidat yang dicoba.

### 1.2 Rumusan Masalah

1.  Bagaimana merepresentasikan papan catur dan gerakan kuda sebagai
    graf?
2.  Bagaimana algoritma Backtracking menemukan urutan kunjungan seluruh
    kotak?
3.  Bagaimana heuristik Warnsdorff membantu menentukan kandidat langkah?
4.  Bagaimana membedakan dan memvalidasi Open Tour serta Closed Tour?

### 1.3 Tujuan

1.  Mengimplementasikan penyelesaian Knight's Tour pada papan 8 × 8.
2.  Menerapkan Backtracking dengan urutan kandidat berdasarkan
    Warnsdorff.
3.  Memastikan setiap kotak dikunjungi tepat satu kali dan setiap
    perpindahan sah.
4.  Menyajikan proses dan hasil pencarian dalam bentuk visual.

## 2. Dasar Teori dan Pemodelan Graf

### 2.1 Representasi Graf

Papan catur 8 × 8 direpresentasikan sebagai graf tak berarah:

\[ G = (V,E) \]

dengan: - (V) adalah himpunan 64 simpul yang masing-masing mewakili satu
kotak papan. - (E) adalah himpunan sisi yang menghubungkan dua kotak
apabila bidak kuda dapat berpindah secara langsung di antara keduanya.

Setiap simpul diberi indeks dari 0 sampai 63. Pemetaan indeks ke baris
dan kolom adalah:

\[ r = `\lfloor `{=tex}i/8 `\rfloor`{=tex},`\qquad `{=tex}c = i
`\bmod 8`{=tex} \]

Sebagai contoh, indeks 0 mewakili A1 dan indeks 63 mewakili H8. Notasi
ini merupakan representasi internal program; tampilan papan menggunakan
koordinat catur.

### 2.2 Gerakan Kuda

Perpindahan kuda selalu berbentuk dua kotak pada satu sumbu dan satu
kotak pada sumbu lainnya. Jika posisi saat ini ((c,r)), kandidat posisi
berikutnya adalah:

\[ (c',r')=(c+`\Delta `{=tex}c,r+`\Delta `{=tex}r) \]

dengan kombinasi:

\[ (`\Delta `{=tex}c,`\Delta `{=tex}r)`\in`{=tex}
{(`\pm1`{=tex},`\pm2`{=tex}),(`\pm2`{=tex},`\pm1`{=tex})} \]

Kandidat hanya sah apabila:

\[ 0 `\leq `{=tex}c' \< 8,`\qquad 0`{=tex} `\leq `{=tex}r' \< 8 \]

Dengan demikian, jumlah tetangga suatu simpul bergantung pada letaknya.
Kotak di tepi atau sudut papan memiliki lebih sedikit kemungkinan
gerakan dibandingkan kotak di bagian tengah.

### 2.3 Adjacency List

Program membangun daftar ketetanggaan (*adjacency list*) untuk seluruh
64 kotak. Untuk setiap kotak, program menghitung seluruh perpindahan
kuda yang masih berada di dalam batas papan, kemudian menyimpan indeks
kotak tujuan yang sah.

Struktur ini disimpan sebagai konstanta `ADJACENCY` di `solver.js`. Saat
pencarian berlangsung, program cukup membaca daftar tetangga tersebut.
Program tidak perlu menghitung ulang delapan pola gerakan kuda pada
setiap pemanggilan pencarian.

### 2.4 Hubungan dengan Lintasan dan Siklus Hamilton

-   **Open Tour** adalah lintasan Hamilton: semua simpul dikunjungi
    tepat satu kali, tetapi simpul terakhir tidak diwajibkan terhubung
    kembali ke simpul awal.
-   **Closed Tour** adalah siklus Hamilton: semua simpul dikunjungi
    tepat satu kali dan simpul terakhir harus bertetangga dengan simpul
    awal.

Pada Closed Tour, sisi dari simpul terakhir ke simpul awal merupakan
sisi penutup siklus. Simpul awal tidak dimasukkan kembali sebagai
kunjungan kedua di dalam daftar rute.

## 3. Algoritma yang Digunakan

### 3.1 Backtracking

Backtracking merupakan teknik pencarian yang membangun solusi secara
bertahap. Ketika suatu pilihan tidak dapat menghasilkan solusi yang
memenuhi syarat, pilihan tersebut dibatalkan dan algoritma kembali ke
keadaan sebelumnya untuk mencoba alternatif lain.

Dalam Knight's Tour, keadaan pencarian terdiri atas: - `path`: urutan
indeks kotak yang telah dipilih. - `visited`: penanda apakah sebuah
kotak sudah dikunjungi. - `current`: kotak yang sedang ditempati kuda.

Secara umum, prosesnya adalah:

1.  Masukkan posisi awal ke `path`.
2.  Tandai posisi awal pada `visited`.
3.  Ambil tetangga dari kotak saat ini yang belum dikunjungi.
4.  Urutkan kandidat berdasarkan heuristik Warnsdorff.
5.  Pilih kandidat, tandai telah dikunjungi, dan tambahkan ke `path`.
6.  Lanjutkan pencarian secara rekursif.
7.  Jika cabang gagal, keluarkan kandidat dari `path` dan tandai kembali
    sebagai belum dikunjungi.
8.  Ulangi sampai ditemukan rute yang memenuhi kondisi atau seluruh
    kandidat pada cabang tersebut habis.

Langkah pembatalan pada tahap 7 merupakan inti Backtracking. Tanpa
pembatalan keadaan, algoritma tidak dapat mencoba cabang alternatif
secara benar.

### 3.2 Heuristik Warnsdorff

Warnsdorff adalah heuristik untuk mengurutkan kandidat langkah kuda.
Prinsipnya adalah mendahulukan kotak tujuan yang mempunyai jumlah
langkah lanjutan belum dikunjungi paling sedikit.

Untuk setiap kandidat (v), program menghitung:

\[ d\_{`\text{tersedia}`{=tex}}(v) = \|{u
`\in `{=tex}Adj(v)`\mid `{=tex}visited\[u\]=false}\| \]

Kandidat kemudian diurutkan menaik berdasarkan nilai tersebut. Kandidat
dengan pilihan lanjutan paling sedikit dicoba terlebih dahulu.

**Ilustrasi konsep:** misalkan dari posisi saat ini terdapat tiga
kandidat: - Kandidat A mempunyai 5 langkah lanjutan. - Kandidat B
mempunyai 2 langkah lanjutan. - Kandidat C mempunyai 3 langkah lanjutan.

Urutan percobaan Warnsdorff adalah B, C, kemudian A. Angka pada
ilustrasi ini hanya contoh untuk menjelaskan aturan pengurutan, bukan
hasil pengukuran dari satu eksekusi program.

Intuisinya adalah kotak yang memiliki sedikit pilihan lebih berisiko
sulit dijangkau jika ditunda terlalu lama. Dengan mengunjungi kotak
semacam itu lebih awal, pencarian diarahkan untuk mengurangi kemungkinan
meninggalkan kotak terisolasi pada bagian akhir.

Warnsdorff **bukan pengganti Backtracking** dan tidak menjamin bahwa
kandidat pertama selalu benar. Heuristik hanya menentukan urutan
percobaan. Jika suatu pilihan gagal, Backtracking tetap mencoba kandidat
berikutnya.

### 3.3 Tie-break Acak yang Dapat Direproduksi

Beberapa kandidat dapat memiliki nilai `onward` yang sama. Untuk
menghindari urutan yang selalu identik pada kondisi seri, implementasi
memberikan nilai `tieBreaker` dari fungsi pseudo-random
`createRandom(seed)`.

Seed dibentuk dari posisi awal, nomor percobaan, dan jenis tur. Karena
generator menggunakan seed, urutan tie-break dapat direproduksi untuk
kombinasi parameter yang sama. Nilai ini hanya dipakai ketika nilai
`onward` sama; prioritas utama tetap jumlah langkah lanjutan.

Program menjalankan beberapa percobaan dengan seed berbeda apabila
percobaan sebelumnya gagal. Batas bawaan pada implementasi adalah 24
percobaan, dengan batas 2.000.000 node pencarian untuk setiap percobaan.

### 3.4 Kondisi Berhenti

Pencarian mencapai kondisi lengkap ketika `path.length` sama dengan 64.

-   Untuk Open Tour, kondisi tersebut cukup untuk menyatakan pencarian
    berhasil.
-   Untuk Closed Tour, program juga harus memastikan bahwa kotak
    terakhir bertetangga dengan `startIndex`.

Jika syarat Closed Tour tidak terpenuhi, cabang tersebut gagal dan
algoritma melakukan backtracking.

## 4. Alur Pseudocode

### 4.1 Pseudocode Pencarian

``` text
SOLVE(start, closed):
    buat visited[64] bernilai false
    path = [start]
    visited[start] = true

    SEARCH(current):
        jika jumlah path = 64:
            jika closed = false:
                kembalikan BERHASIL
            jika current bertetangga dengan start:
                kembalikan BERHASIL
            kembalikan GAGAL

        candidates = tetangga current yang belum dikunjungi
        urutkan candidates dengan Warnsdorff

        untuk setiap next dalam candidates:
            visited[next] = true
            tambahkan next ke path

            jika SEARCH(next) berhasil:
                kembalikan BERHASIL

            hapus next dari path
            visited[next] = false

        kembalikan GAGAL

    jika SEARCH(start) berhasil:
        kembalikan path
    selain itu:
        kembalikan TIDAK ADA SOLUSI
```

Pseudocode di atas menjelaskan alur inti. Implementasi aktual juga
memiliki pengendalian jumlah percobaan, batas node per percobaan, serta
tie-break pseudo-random.

### 4.2 Pseudocode Pengurutan Warnsdorff

``` text
URUTKAN_KANDIDAT(current, visited):
    candidates = tetangga current yang belum dikunjungi

    untuk setiap kandidat:
        hitung jumlah tetangga kandidat
        yang belum dikunjungi
        berikan nilai tie-break

    urutkan berdasarkan:
        1. jumlah langkah lanjutan terkecil
        2. nilai tie-break terkecil

    kembalikan candidates
```

## 5. Pembahasan Implementasi Program

Implementasi algoritma utama berada pada `js/solver.js`. Bagian
pentingnya dijelaskan berikut.

### 5.1 Pembentukan Daftar Ketetanggaan

Fungsi `buildAdjacencyList()` membuat daftar tetangga untuk setiap
indeks kotak. Program mengubah indeks menjadi baris dan kolom,
menerapkan delapan kemungkinan offset kuda, menyaring posisi di luar
papan, lalu mengubah posisi yang sah kembali menjadi indeks.

Hasilnya disimpan dalam `ADJACENCY`. Struktur tersebut digunakan oleh
fungsi pencarian dan validasi.

### 5.2 Menghitung Langkah Lanjutan

Fungsi `countAvailableMoves(square, visited)` menelusuri tetangga dari
suatu kotak dan menghitung berapa banyak yang belum dikunjungi. Nilai
inilah yang digunakan sebagai skor Warnsdorff.

### 5.3 Menyusun Kandidat

Di dalam fungsi `search(current)`, program: 1. mengambil tetangga yang
belum dikunjungi; 2. menghitung nilai `onward` setiap kandidat; 3.
memberi nilai tie-break; 4. mengurutkan kandidat berdasarkan `onward`
menaik, lalu tie-break.

Dengan demikian, kandidat yang lebih terbatas dicoba lebih dahulu.

### 5.4 Rekursi dan Backtracking

Untuk setiap kandidat, program menandai `visited[next] = true` dan
menambahkan indeks ke `path`. Kemudian `search(next)` dipanggil.

Jika pencarian dari kandidat tersebut gagal, program menjalankan dua
operasi pembatalan:

``` javascript
path.pop();
visited[next] = false;
```

Kedua operasi harus dilakukan bersama. `path.pop()` menghapus langkah
terakhir, sedangkan `visited[next] = false` mengizinkan kotak tersebut
dipertimbangkan kembali melalui cabang lain.

### 5.5 Pengendalian Pencarian

Implementasi menggunakan `maxAttempts` dan `maxNodesPerAttempt` sebagai
batas pengaman. Nilai bawaan masing-masing adalah 24 percobaan dan
2.000.000 node per percobaan.

Jika batas tercapai tanpa solusi, fungsi mengembalikan `null`. Artinya,
solver tidak menemukan rute dalam batas pencarian yang diberikan; hal
tersebut tidak otomatis membuktikan bahwa rute matematis tidak ada.

### 5.6 Validasi Rute

Fungsi `validateKnightTour(path, startIndex, closed)` memeriksa: 1. rute
berupa array dengan panjang tepat 64; 2. elemen pertama sama dengan
posisi awal; 3. seluruh 64 indeks unik; 4. setiap pasangan posisi
berurutan merupakan tetangga legal; 5. untuk Closed Tour, posisi
terakhir bertetangga dengan posisi awal.

Validasi ini penting karena keberhasilan fungsi pencarian sebaiknya
tidak hanya dinilai dari adanya array hasil, tetapi juga dari
terpenuhinya seluruh aturan persoalan.

## 6. Analisis Kompleksitas

Misalkan (V=64) adalah jumlah kotak dan setiap kotak mempunyai paling
banyak 8 tetangga.

### 6.1 Kompleksitas Waktu

Pada setiap tingkat rekursi, algoritma memilih satu dari sejumlah
kandidat yang belum dikunjungi. Dalam kasus terburuk, pencarian
Backtracking dapat menjelajahi banyak urutan gerakan. Batas atas kasar
ruang pencarian bersifat faktorial terhadap jumlah simpul, atau dapat
dinyatakan secara longgar sebagai eksponensial.

Pengurutan kandidat pada satu node melibatkan paling banyak 8 tetangga.
Karena derajat maksimum graf adalah konstan, biaya pengurutan lokal
tersebut terbatas. Namun, jumlah node pencarian dapat tumbuh sangat
besar.

Warnsdorff mengubah urutan eksplorasi dan sering membantu menemukan
solusi lebih cepat pada praktiknya. Heuristik ini tidak mengubah sifat
kompleksitas terburuk Backtracking menjadi polinomial.

### 6.2 Kompleksitas Ruang

Struktur utama yang digunakan adalah: - adjacency list untuk 64 simpul
dan paling banyak 8 sisi keluar per simpul; - array `visited` berukuran
64; - array `path` berukuran paling banyak 64; - stack rekursi dengan
kedalaman paling banyak 64.

Dengan ukuran papan tetap 8 × 8, kebutuhan ruang struktur pencarian
adalah (O(V+E)), dan karena (E`\leq `{=tex}8V), dapat disederhanakan
menjadi (O(V)). Kedalaman rekursi juga paling banyak (O(V)).

## 7. Pengujian dan Validasi

### 7.1 Pengujian Otomatis

Proyek menyediakan `tests/solver.test.js`. Pengujian menggunakan modul
`node:assert/strict` dan memeriksa empat kasus:

  Kasus   Posisi awal   Jenis tur
  ------- ------------- -------------
  1       A1            Open Tour
  2       D4            Open Tour
  3       H8            Closed Tour
  4       E4            Closed Tour

Untuk setiap kasus, pengujian memastikan: - solver mengembalikan
hasil; - panjang rute adalah 64; - tidak ada indeks kotak yang
berulang; - posisi pertama sesuai input; - `validateKnightTour()`
mengembalikan `true`.

Jalankan pengujian dari direktori proyek dengan:

``` bash
npm test
```

Pengujian ini merupakan empat kasus representatif, bukan pembuktian
formal bahwa semua kemungkinan posisi awal dan konfigurasi akan selalu
berhasil dalam batas percobaan yang ditetapkan.

### 7.2 Pengujian Manual

Pengujian manual dapat dilakukan melalui antarmuka web: 1. pilih posisi
awal; 2. pilih Open Tour atau Closed Tour; 3. jalankan pencarian; 4.
amati urutan angka, langkah per iterasi, dan garis rute; 5. periksa
bahwa rute mengunjungi 64 kotak dan memenuhi jenis tur yang dipilih.

Untuk Closed Tour, visualisasi garis harus memperlihatkan hubungan
penutup dari kotak terakhir ke kotak awal.

### 7.3 Interpretasi Hasil

Rute yang valid harus memenuhi semua aturan gerak kuda dan kunjungan
tunggal. Jumlah langkah yang ditampilkan adalah 64 posisi kunjungan,
bernomor dari 0 sampai 63. Pada Closed Tour, sisi penutup kembali ke
posisi awal tidak dihitung sebagai kunjungan tambahan.

## 8. Arsitektur Program

Kode dipisahkan berdasarkan tanggung jawab agar algoritma tidak
bercampur dengan antarmuka.

  -----------------------------------------------------------------------
  Berkas                              Fungsi
  ----------------------------------- -----------------------------------
  `js/solver.js`                      Graf gerak kuda, Backtracking,
                                      Warnsdorff, dan validasi.

  `js/solver.worker.js`               Menjalankan solver melalui Web
                                      Worker.

  `js/board.js`                       Membentuk papan dan mengelola
                                      representasi posisi.

  `js/visualization.js`               Menggambar garis rute.

  `js/main.js`                        Mengelola input, kontrol, dan
                                      komunikasi antarmodul.

  `css/style.css`                     Tampilan dan animasi antarmuka.

  `tests/solver.test.js`              Pengujian otomatis solver.
  -----------------------------------------------------------------------

Penggunaan Web Worker memisahkan proses pencarian dari thread antarmuka.
Dengan demikian, proses pencarian yang intensif tidak harus membuat
kontrol visualisasi berhenti merespons.

## 9. Kesimpulan

Knight's Tour dapat dimodelkan sebagai persoalan lintasan Hamilton pada
graf gerak kuda. Pada Open Tour, program mencari lintasan yang
mengunjungi seluruh simpul tepat satu kali. Pada Closed Tour, lintasan
juga harus memiliki sisi penutup dari simpul terakhir menuju simpul
awal.

Program menerapkan Backtracking untuk mengeksplorasi pilihan secara
sistematis dan membatalkan pilihan ketika cabang tidak menghasilkan
solusi. Heuristik Warnsdorff mengurutkan kandidat berdasarkan jumlah
langkah lanjutan yang masih tersedia, sehingga kotak dengan pilihan
lebih sedikit dicoba lebih dahulu. Tie-break pseudo-random yang
menggunakan seed membantu memvariasikan urutan kandidat ketika skor
Warnsdorff sama.

Heuristik tidak menghilangkan kebutuhan Backtracking karena pilihan yang
tampak paling baik secara lokal belum tentu menghasilkan solusi lengkap.
Oleh sebab itu, validasi rute tetap diperlukan untuk memastikan panjang,
keunikan simpul, legalitas perpindahan, dan syarat penutupan siklus.

## Referensi

1.  P. J. Warnsdorff, *Des Räthsel der Springer-tour auf dem
    Schachbrete*, 1823.
2.  Materi perkuliahan Teori Graf, Kelas Teori Graf B.
3.  Kode sumber proyek Knight's Tour, khususnya `js/solver.js` dan
    `tests/solver.test.js`.

------------------------------------------------------------------------

**Catatan pengumpulan:** Lengkapi NRP dan nama dua anggota kelompok
sebelum laporan dikumpulkan. Tambahkan tangkapan layar hasil program dan
keluaran pengujian jika diminta oleh dosen.
