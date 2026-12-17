# Catatan Perubahan

Catatan perubahan untuk proyek Wayang Kulit Interaktif. Format mengikuti pola
Keep a Changelog. Belum ada nomor rilis resmi yang ditetapkan, jadi perubahan
terbaru dicatat sebagai **Unreleased** sampai versi dan tag GitHub dibuat.

## [Unreleased] - 2026-12-16

### Ditambahkan

- Mode **Bermain dengan Wayang Fisik** dengan pemilihan port Arduino melalui
  Web Serial pada 115200 baud.
- Pemeriksaan balasan status Nano sebelum permainan fisik dapat dimulai.
- Form kalibrasi steps/mm, konfirmasi posisi kereta di tengah, dan tombol mulai,
  hentikan, serta putuskan koneksi.
- Panel status langsung untuk gestur tangan dan posisi rel X/Y.
- Kontrol fisik berbasis kamera: posisi wayang virtual di layar menjadi acuan
  target rel; gestur telunjuk mengatur pose servo.
- Gerak manual fisik hanya diterapkan pada wayang yang memiliki tangan pelacak
  aktif. Servo hanya aktif untuk telunjuk tertekuk dengan tiga jari lain lurus,
  dengan konfirmasi gestur untuk mencegah servo bolak-balik.
- Batas target gerak browser ±110 mm dari titik awal, dengan target gerak kecil
  bertahap dan pembaruan status Nano.
- Pemeriksaan keselamatan kedua menolak setiap perintah `G` di luar ±110 mm dan
  menghentikan sesi bila status posisi Nano sudah berada di luar batas web.
- Pesan error serial yang menampilkan perintah atau balasan yang gagal untuk
  membantu diagnosis.
- Terjemahan Indonesia dan English untuk tampilan mode wayang fisik.
- Penyesuaian hand tracking: pencocokan dua tangan mempertimbangkan identitas
  handedness MediaPipe dan perpindahan telapak agar kontrol tidak mudah tertukar.
- Ambang confidence deteksi/presence/tracking tangan sedikit dilonggarkan untuk
  membantu webcam dengan pencahayaan atau occlusion yang kurang ideal.

### Diubah

- Gestur satu/dua jari untuk maju/mundur tidak lagi mengendalikan lengan; servo
  memakai gestur servo telunjuk yang terpisah.
- Pose lengan wayang virtual mengikuti pose servo yang terkonfirmasi. Sesi
  manual tidak mengirim perintah servo saat mulai; perintah pertama baru dikirim
  setelah gestur telunjuk-ditekuk atau telapak terkonfirmasi.
- Sesi fisik mengirim `T0` agar firmware tidak menggerakkan servo mengikuti rel;
  lengan hanya digerakkan oleh gestur.
- Halaman mode fisik kini meminta konfirmasi bahwa rel berada di tengah dan
  kalibrasinya sudah diuji sebelum mengizinkan permainan dimulai.
- Koneksi serial tidak langsung menggerakkan motor; pengguna harus menekan
  tombol mulai secara eksplisit.
- Saat memainkan mode fisik, gerak rel mengikuti perpindahan horizontal wayang
  virtual di panggung. Wayang kanan dipetakan ke rel X dan wayang kiri ke rel Y.
- Kontrol serial membersihkan balasan lama, memperpanjang batas waktu respons,
  dan tidak langsung menghentikan sesi jika firmware menolak target karena
  gerakan sebelumnya masih berlangsung.
- Permintaan status Nano (`?`) dicoba ulang sekali setelah timeout; balasan
  status dengan format yang tidak dikenal ditampilkan agar diagnosis lebih jelas.
- Parser status menerima varian firmware `ST X=.. Y=.. S=.. SY=.. CX=.. CY=.. B=..`
  selain format `SX=.. SY=..`. Nilai kalibrasi yang tidak tersedia atau nol
  dikirim ulang melalui `KX`/`KY`, bukan dianggap sudah sama.
- Satu balasan status yang terlambat atau tidak dikenali tidak lagi langsung
  menghentikan sesi; posisi tidak diketahui berarti tidak ada perintah gerak,
  dan status dicoba lagi pada pembaruan berikutnya.
- Perintah setup opsional (`K`, `C`, `F`, `A`, `V`, `T`, `S`) yang ditolak
  dengan `ERR` tidak membatalkan sesi; firmware memakai pengaturan yang ada.
  Timeout komunikasi tetap menghentikan sesi.
- Balasan perintah menerima `OK` maupun baris status (`ST ...`) sebagai tanda
  diterima, mengikuti perilaku `wayang_stepper.py`; baris `ERR` tetap ditolak.
- Tampilan kontrol fisik disesuaikan untuk layar kecil dan navigasi keyboard.

### Diperbaiki

- Alur mulai dan berhenti permainan fisik serta pemutusan port serial.
- Penanganan kegagalan kamera, status Nano, dan balasan perintah serial.
- Penghentian sesi saat pengguna memutus koneksi ketika permainan sedang aktif.
- Target yang melewati batas internal firmware (misalnya
  `ERR batas X maksimal 10.0`) tidak lagi menghentikan sesi. Batas dibaca dari
  balasan, target dibatasi ulang, dan gerak dicoba lagi; batas yang diketahui
  ditampilkan di panel pertunjukan.
- Status posisi yang tidak masuk akal seperti `X=-2590 mm` menjeda pengiriman
  gerak, mengirim perintah berhenti sekali, dan menampilkan peringatan di panel
  tanpa menutup sesi atau membawa pengguna keluar dari layar bermain fisik.
- Lengan/badan wayang diam di posisi terakhir ketika tidak ada tangan yang
  terdeteksi. Perintah gerak rel tidak dikirim tanpa setidaknya satu tangan
  terlacak; deteksi MediaPipe difilter berdasarkan confidence dan bentuk tangan.
- Mode bermain fisik memakai penugasan tangan dan pasangan jari Wayang Virtual;
  mode fisik tetap mengaktifkan dua tokoh untuk mengendalikan dua rel.
- Panel bermain fisik dipadatkan di bawah kontrol panggung; petunjuk gestur dan
  posisi rel dapat dibuka saat dibutuhkan, sementara tombol Stop tetap terlihat.
- Dialog persiapan Wayang Fisik diringkas: kartu koneksi lebih pendek, kalibrasi
  lebih padat, dan tombol mulai tetap terjangkau saat konten discroll.
- Mode **Bermain otomatis** pada Wayang Fisik menjalankan gerak demo tanpa
  kamera; rel mengikuti posisi wayang layar dan servo bergerak bergantian.
  Mode manual berbasis kamera tetap menjadi pilihan default.
- Tombol pintas **Mulai bermain otomatis** kini tersedia di panel saat sesi
  fisik berlangsung, sehingga mode kamera dapat dialihkan ke demo tanpa
  menghentikan sesi atau membuka dialog persiapan lagi.
- Pemetaan tangan fisik kini memakai label tangan kiri/kanan dari MediaPipe,
  bukan slot pelacakan. Saat satu tangan tertangkap, wayang yang sesuai tetap
  bergerak meski slot atau posisi tangan berubah; mode kamera/menu lain tetap
  memakai pemetaan sebelumnya.
- Penggeser kecepatan maksimum rel (2–15 mm/detik) tersedia sebelum dan saat
  bermain. Perubahan langsung dikirim sebagai perintah `F` ke Nano; jika
  firmware menolak kontrol kecepatan, panel memberi tahu dan tidak menganggap
  nilai baru telah diterapkan.
- Panel kontrol Wayang Fisik kini tertutup sepenuhnya saat sesi dimulai. Ikon
  pengaturan berada di toolbar panggung, dekat tombol tangkapan layar dan
  perekam; klik untuk menampilkan panel. Toolbar tetap terlihat selama sesi
  fisik, dan panel Wayang Virtual tidak diubah.
- Board ESP32 Angklung memakai koneksi Web Serial terpisah di panel Wayang
  Fisik. Status playlist dibaca dari keluaran sketch; kontrol play/stop,
  lagu berikutnya, ulang playlist, getar, dan putar ulang tersedia tanpa
  mengirim perintah ke port Nano Wayang.
- Kontrol Angklung dapat dibuka dari toolbar panggung pada Wayang Virtual
  maupun Fisik. Tes nada memakai protokol `H<indeks>,<ms>` dari sketch terbaru
  dan menyediakan indeks 0–10. Iringan sederhana mengikuti ketukan musik web
  setelah kalibrasi tempo 4 ketukan; ini bukan transkripsi melodi MP3.
- Gerak Wayang Fisik mengikuti pergeseran tangan mendatar: gerakkan tangan ke
  kanan/kiri untuk menggerakkan wayang ke arah yang sama, tanpa gestur telunjuk.
  Kepalan mengangkat lengan servo dan telapak terbuka menurunkannya.
- Deteksi servo memakai rasio 2D untuk kelurusan jari dan toleransi tekukan
  telunjuk dari beberapa arah. Status gestur kiri/kanan tampil di kepala panel.
- Tombol **Angkat kedua lengan** dan **Turunkan kedua lengan** ditambahkan di
  panel Wayang Fisik sebagai kontrol manual dan alat diagnosis servo fisik.
- Kontrol lengan Wayang Virtual dikembalikan ke kontrol tongkat lengan biasa;
  gestur servo khusus hanya berlaku di Wayang Fisik. Pemetaan kendali
  kiri/kanan tetap dipertahankan.
- Gestur servo Wayang Fisik dikembalikan ke pola sebelumnya: kepalan untuk
  mengangkat lengan dan telapak terbuka untuk menurunkannya.
- Mode fisik kini memakai input tongkat lengan kamera yang sama seperti Wayang
  Virtual. Gestur kepalan/telapak hanya mengatur servo fisik; pose lengan layar
  tidak lagi dipaksa ke target statis yang membuat gerak tampak kaku atau
  tertekuk.
- Pemetaan tangan di mode fisik dikoreksi: label handedness MediaPipe dibalik
  karena frame kamera dikirim tanpa mirror padahal model mengasumsikan input
  selfie-mirror. Dengan begitu tangan kanan mengendalikan wayang/servo kanan
  (S1/S2) dan tangan kiri mengendalikan wayang/servo kiri (S3/S4). Fallback
  posisi telapak tetap memakai koordinat selfie hasil `analyze()` (x sudah
  dicerminkan), sehingga tangan kiri tetap memilih wayang kiri.
- Kendali fisik memakai input telapak, pemetaan tangan, dan pasangan jari yang
  sama dengan Wayang Virtual, tanpa filter arah khusus atau pose satu/dua jari.
  Target rel mengikuti posisi wayang layar; pemetaan motor `X: -1` dan `Y: +1`
  membuat gerakan telapak ke kiri menggerakkan kedua rel maju pada rig yang diuji.
- Petunjuk gestur servo selalu terlihat di panel Wayang Fisik, tidak lagi hanya
  di dalam bagian "Gestur dan posisi" yang terlipat.

### Pengujian

- Pemeriksaan sintaks JavaScript pada `main.js`, `tracking.js`, dan `i18n.js`.
- Uji parser status dengan contoh balasan `ST X=.. Y=.. S=.. SY=..` dan format
  `SX=.. SY=..`, termasuk nilai kalibrasi yang hilang.
- Uji alur sesi fisik dengan port serial tiruan dan landmark tangan sintetis:
  gestur kepalan mengubah status servo menjadi "Servo naik" dan mengirim
  perintah servo; telapak mengirim perintah turun. Tombol manual juga diuji:
  "Turunkan kedua lengan" mengirim `S1 25`/`S2 25`/`S3 0`/`S4 0`, dan "Angkat
  kedua lengan" mengirim target naik ke kedua pasang servo. Ini bukan pengujian
  hardware.
- Uji pemetaan tangan mode fisik dengan label MediaPipe dan koordinat selfie
  sintetis: label `Left` (tangan kanan pengguna pada frame kamera tanpa mirror)
  memilih wayang/servo kanan dan mengirim `S1`/`S2`; label `Right` memilih
  wayang/servo kiri dan mengirim `S3`/`S4`. Fallback posisi telapak saat label
  tidak tersedia juga diuji, termasuk saat hanya satu tangan tampak. Ini bukan
  pengujian hardware.
- Uji klasifikasi kepalan, satu jari, dua jari, telapak, dan pose lain
  dari landmark sintetis.
- Uji pembacaan batas dari balasan `ERR batas X maksimal 10.0`, pembatasan
  target, dan percobaan ulang tanpa menghentikan sesi.
- Uji input telapak yang dipakai bersama Wayang Virtual: pergeseran tangan ke
  kanan/kiri mengubah posisi wayang layar, dan target rel X/Y mengikuti posisi
  layar dengan tanda motor `X: -1` dan `Y: +1`. Gestur telunjuk tidak menjadi
  syarat gerak dan target tetap dibatasi firmware. Ini bukan pengujian hardware.
- Uji target servo mode otomatis bergantian, status mode otomatis, dan pilihan
  kamera manual tetap menjadi default.
- Uji penggeser speed: batas aman 2–15 mm/detik, sinkron kedua kontrol, dan
  perintah feed-rate `F` ke Nano.
- Simulasikan parser keluaran Angklung: startup, judul lagu, stop, ulang, dan
  getar.
- Uji controller tanpa tangan dan dengan landmark palsu: output tetap `hold`;
  uji `Puppet` memastikan badan dan lengan tidak bergeser saat `hold`.
- Pemeriksaan dasar struktur HTML dan ID duplikat.
- `git diff --check` pada berkas yang diperbarui.
- **Belum diuji pada perangkat fisik.** Firmware yang terpasang di Nano belum
  dicocokkan atau diverifikasi, dan sketch di folder Arduino belum dipastikan
  sebagai program yang sedang digunakan.

### Catatan kompatibilitas dan keselamatan

- Mode serial memerlukan browser yang mendukung Web Serial dan halaman HTTPS
  atau `localhost`; aplikasi dijalankan melalui server lokal, bukan `file://`.
- Membuka port dapat mereset Nano. Posisikan kereta di tengah sebelum memilih
  port, dan jangan menganggap pembacaan posisi nol sebagai sensor posisi fisik.
- Batas ±110 mm pada browser adalah batas perangkat lunak; ini bukan pengganti
  limit switch atau pemeriksaan mekanik.
- Uji awal harus dilakukan dengan lintasan kosong, pengawasan orang dewasa, dan
  sakelar daya yang mudah dijangkau. Jangan memakai port yang sama bersamaan
  dengan Serial Monitor atau program Python.
