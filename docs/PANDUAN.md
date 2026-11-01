# Panduan UTS RPL: Proposal Rancangan Perangkat Lunak

**Mata Kuliah:** Rekayasa Perangkat Lunak (INF153 / MK36)  
**Format acuan:** GEMASTIK XIX 2026 — Divisi Pengembangan Perangkat Lunak  
**Sumber:** *Panduan UTS RPL | Proposal Rancangan Perangkat Lunak* (14 halaman), berdasarkan RPS RPL MK36/INF153 revisi 2026 dan Panduan GEMASTIK XIX 2026.

> **Catatan penting:** UTS ini merupakan simulasi akademik dengan format GEMASTIK, bukan pendaftaran resmi GEMASTIK. Checkpoint dan rubrik operasional yang disebut sebagai rekomendasi dalam dokumen ini adalah alat validasi internal mata kuliah, bukan rubrik resmi tambahan GEMASTIK.

## Daftar Isi

1. [Ringkasan Ketentuan UTS](#1-ringkasan-ketentuan-uts)
2. [Luaran yang Dikumpulkan](#2-luaran-yang-dikumpulkan)
3. [Struktur Proposal UTS: Poin a–f](#3-struktur-proposal-uts-poin-af)
4. [Checkpoint 0: Validasi Ide dan Kelayakan Tim](#4-checkpoint-0-validasi-ide-dan-kelayakan-tim)
5. [Checkpoint 1: Validasi Judul Proposal](#5-checkpoint-1-validasi-judul-proposal)
6. [Checkpoint 2: Latar Belakang Ide](#6-checkpoint-2-latar-belakang-ide)
7. [Checkpoint 3: Tujuan dan Manfaat](#7-checkpoint-3-tujuan-dan-manfaat)
8. [Checkpoint 4: Batasan Perangkat Lunak](#8-checkpoint-4-batasan-perangkat-lunak)
9. [Checkpoint 5: Metodologi, WBS, Effort, dan Jadwal](#9-checkpoint-5-metodologi-wbs-effort-dan-jadwal)
10. [Checkpoint 6: Analisis Kebutuhan dan Desain Solusi](#10-checkpoint-6-analisis-kebutuhan-dan-desain-solusi)
11. [Kriteria Kesiapan Awal menuju GEMASTIK](#11-kriteria-kesiapan-awal-menuju-gemastik)
12. [Gate Final Proposal](#12-gate-final-proposal)
13. [Presentasi dan Proposal Defense](#13-presentasi-dan-proposal-defense)
14. [Rubrik Operasional UTS](#14-rubrik-operasional-uts)
15. [Checklist Pengumpulan](#15-checklist-pengumpulan)
16. [Lembar Self-Assessment Tim](#16-lembar-self-assessment-tim)
17. [Ringkasan Praktis](#17-ringkasan-praktis)

---

## 1. Ringkasan Ketentuan UTS

| Aspek | Ketentuan |
|---|---|
| Mata kuliah | Rekayasa Perangkat Lunak (INF153 / MK36) |
| Bentuk UTS | Proposal dan presentasi/*defense* daring |
| Jumlah anggota tim | 3 mahasiswa per kelompok |
| Pertemuan | Pertemuan ke-8 |
| Alokasi waktu yang tercantum | 3 × 50 menit |
| Luaran utama UTS | Proposal poin a–f dan bahan presentasi |

UTS berfokus pada penyusunan serta presentasi **Proposal Rancangan Perangkat Lunak**. Proposal yang dinilai merupakan rancangan awal (*baseline*) yang akan diteruskan ke tahap pengembangan produk setelah UTS.

Penilaian UTS dibatasi pada enam bagian berikut:

- **a.** Judul/nama perangkat lunak.
- **b.** Latar belakang ide.
- **c.** Tujuan dan manfaat.
- **d.** Batasan perangkat lunak.
- **e.** Metodologi pengembangan, termasuk justifikasi metodologi dan WBS.
- **f.** Analisis kebutuhan dan desain solusi.

Bagian proposal penuh GEMASTIK berikut belum menjadi penilaian UTS dan akan diteruskan setelah UTS:

- Implementasi perangkat lunak.
- Screenshot/*mockup* antarmuka.
- Dokumentasi cara penggunaan.

RPS memberi perhatian utama pada **kualitas justifikasi metodologi** dan **ketepatan analisis kebutuhan serta desain**.

## 2. Luaran yang Dikumpulkan

| No. | Luaran | Format | Ketentuan |
|---:|---|---|---|
| 1 | Proposal UTS | PDF | Memuat poin a–f; ringkas, konsisten, dan mudah dibaca. |
| 2 | Bahan presentasi | PPTX atau PDF | Disarankan 8–10 slide; fokus pada masalah, solusi, metodologi, WBS, model desain, dan arsitektur. |
| 3 | Lampiran kontribusi tim | 1 halaman | Mencatat kontribusi setiap anggota serta artefak yang menjadi tanggung jawab utamanya. |

**Ketentuan untuk proposal GEMASTIK penuh:** panduan menyebut batas maksimal 30 halaman dan ukuran file maksimal 10 MB. Ketentuan ini merujuk pada proposal penuh GEMASTIK; untuk pengumpulan UTS, tetap perhatikan instruksi dosen/LMS.

## 3. Struktur Proposal UTS: Poin a–f

### a. Judul/Nama Perangkat Lunak

Tuliskan nama solusi yang jelas dan konsisten dengan masalah yang hendak diselesaikan.

**Bukti/artefak yang diharapkan:** judul menunjukkan solusi serta konteks atau target penggunanya secara spesifik.

**Kesalahan umum:** judul terlalu umum, penuh *buzzword*, atau mengklaim teknologi/fitur yang sebenarnya belum dirancang.

### b. Latar Belakang Ide

Jelaskan:

- Konteks atau lingkungan tempat masalah terjadi.
- Masalah utama dan pengguna yang terdampak.
- Urgensi masalah.
- Data, observasi, wawancara, dokumen, statistik, atau referensi pendukung.
- Proses yang berjalan saat ini dan kelemahannya.
- Solusi atau produk sejenis yang sudah ada.
- Celah (*gap*) yang belum ditangani dan arah pembeda solusi yang diusulkan.

**Kesalahan umum:** hanya berdasarkan opini, tanpa bukti, atau membahas masalah terlalu luas.

### c. Tujuan dan Manfaat

Nyatakan tujuan produk dan manfaat bagi pengguna maupun *stakeholder*. Tujuan harus dapat ditelusuri ke masalah dan fitur yang dirancang.

Uraikan dampak yang logis, misalnya penghematan waktu, peningkatan akses, pengurangan kesalahan, peningkatan visibilitas proses, atau efisiensi pengelolaan—jika memang relevan dan dapat dievaluasi.

**Kesalahan umum:** tujuan hanya berbunyi “membuat aplikasi” dan manfaat masih generik.

### d. Batasan Perangkat Lunak

Tuliskan secara tegas:

- Aktor dan hak akses.
- Fitur yang termasuk lingkup pengembangan (*in-scope*).
- Fitur yang belum dikerjakan (*out-of-scope*).
- Platform utama dan alasannya.
- Data yang disimpan/diproses dan sumbernya.
- Integrasi/API atau layanan pihak ketiga yang digunakan.
- Asumsi dan keterbatasan, termasuk waktu, jumlah anggota, infrastruktur, keamanan, privasi, dan lisensi.

Lingkup harus realistis. Proposal yang kuat tidak harus memiliki fitur sangat banyak; fitur inti harus tepat sasaran, konsisten, dan dapat diselesaikan.

### e. Metodologi Pengembangan

Jelaskan metode yang dipilih, alasan pemilihan, tahapan kerja, WBS, estimasi effort, ketergantungan pekerjaan, jadwal, serta pembagian tanggung jawab.

Metode tidak cukup hanya disebutkan. Tim harus menjelaskan mengapa metode tersebut cocok dengan karakteristik proyek dan bagaimana metode itu benar-benar akan diterapkan.

### f. Analisis Kebutuhan dan Desain Solusi

Artefak yang diharapkan dapat mencakup:

- Use Case Diagram.
- Activity Diagram.
- Sequence Diagram.
- Class Diagram.
- ERD (*Entity Relationship Diagram*).
- Diagram arsitektur.
- Component Diagram atau struktur komponen yang setara.
- Rencana API konseptual, apabila sistem menggunakan client-server/REST.
- Tabel *traceability* yang menghubungkan kebutuhan hingga komponen arsitektur.

**Prinsip utama:** diagram harus konsisten dan saling berhubungan; jangan membuat diagram sebagai artefak yang berdiri sendiri.

## 4. Checkpoint 0: Validasi Ide dan Kelayakan Tim

Sebelum judul dikunci, tim perlu memastikan bahwa ide layak dikembangkan oleh tiga mahasiswa dan memiliki dasar masalah yang memadai.

| Aspek | Pertanyaan validasi | Bukti minimum |
|---|---|---|
| Masalah nyata | Apakah masalah benar-benar dialami pengguna, bukan sekadar asumsi tim? | Observasi, wawancara singkat, data, dokumen, atau referensi. |
| Urgensi | Apakah masalah cukup penting untuk diselesaikan sekarang? | Dampak terhadap waktu, biaya, akses, kualitas layanan, risiko, atau produktivitas. |
| Target pengguna | Apakah pengguna utama dan *stakeholder* jelas? | Kelompok pengguna, konteks penggunaan, dan kebutuhan inti. |
| Kesesuaian solusi perangkat lunak | Apakah perangkat lunak merupakan media solusi yang tepat? | Hubungan langsung antara masalah dan fungsi perangkat lunak. |
| Kelayakan | Apakah versi inti dapat dibangun oleh tiga orang dalam satu semester? | MVP, fitur prioritas, WBS awal, dan estimasi effort. |
| Orisinalitas awal | Apakah tim telah mengecek solusi serupa? | Minimal 2–3 pembanding dan penjelasan gap/diferensiasi. |

Gunakan checkpoint ini sebelum mengunci judul atau menginvestasikan banyak waktu pada implementasi.

## 5. Checkpoint 1: Validasi Judul Proposal

Judul bukan kriteria terpisah dalam kriteria resmi GEMASTIK, tetapi menjadi kesan pertama mengenai konsistensi masalah, solusi, kebaruan, dampak, dan kelayakan.

### Formula judul yang disarankan

> **[Nama Produk]: [Jenis Solusi/karakter inti] untuk [masalah atau hasil yang dituju] pada [target pengguna/konteks].**

Tidak semua unsur harus selalu ditulis, tetapi pembaca sebaiknya segera memahami produknya, target penggunanya, dan masalah yang diselesaikan.

### Kriteria penilaian judul internal

Beri skor **0–2** untuk setiap kriteria berikut.

1. **Spesifik:** lebih jelas daripada sekadar “Sistem Informasi X”.
2. **Masalah/hasil jelas:** masalah atau hasil utama mudah dipahami.
3. **Target/konteks jelas:** pengguna atau konteks penerapan terlihat.
4. **Diferensiasi:** judul memberi sinyal pembeda yang relevan.
5. **Tidak overclaim:** istilah seperti AI, prediktif, adaptif, real-time, cerdas, otomatis, atau inklusif hanya digunakan jika fiturnya benar-benar dirancang dan dapat dibuktikan.
6. **Konsisten dengan scope:** klaim di judul termasuk dalam batasan proyek.
7. **Layak dikerjakan:** judul tidak memaksakan lingkup terlalu besar untuk tim tiga orang.
8. **Ringkas dan mudah diingat:** tidak berulang dan mudah dipresentasikan.

Skor maksimum adalah **16**.

| Skor | Status internal | Keputusan |
|---:|---|---|
| 14–16 | GREEN — sangat kuat | Judul dapat dikunci; lanjutkan validasi isi proposal. |
| 11–13 | YELLOW — cukup kuat | Revisi minor agar masalah, target, atau pembeda lebih eksplisit. |
| 0–10 | RED — belum kuat | Jangan dikunci; lakukan revisi mayor pada masalah/solusi. |

**Syarat judul sangat baik menurut checkpoint internal:** skor minimal 14/16 **dan tidak ada skor 0** pada tiga item kritis: masalah/hasil jelas, target/konteks jelas, dan tidak overclaim/konsistensi scope sebagaimana diterangkan dalam panduan.

Contoh evolusi judul dalam panduan:

- **Lemah:** “Sistem Informasi Laboratorium” — terlalu umum.
- **Cukup:** “LabReserve: Aplikasi Reservasi Laboratorium Berbasis Web” — produk dan konteks jelas, tetapi nilai pembeda/outcome belum kuat.
- **Kuat:** “LabReserve: Sistem Reservasi dan Analitik Utilisasi untuk Mengurangi Konflik Jadwal Laboratorium Perguruan Tinggi” — masalah, konteks, dan nilai tambahan lebih terlihat. Klaim analitik hanya digunakan apabila fitur tersebut benar-benar dibangun.

## 6. Checkpoint 2: Latar Belakang Ide

Latar belakang harus meyakinkan pembaca bahwa masalahnya **nyata, penting, layak diselesaikan dengan perangkat lunak, dan dipahami oleh tim berdasarkan kondisi yang berjalan saat ini**.

| Aspek | Yang perlu dijawab | Bukti yang diharapkan |
|---|---|---|
| Konteks | Di lingkungan apa masalah terjadi? | Konteks organisasi/masyarakat, proses saat ini, dan target pengguna. |
| Masalah inti | Apa satu masalah utama yang spesifik? | Rumusan masalah yang jelas dan tidak terlalu luas. |
| Data pendukung | Apa bukti bahwa masalah terjadi? | Data, observasi, wawancara, dokumen, statistik, atau referensi. |
| Urgensi | Mengapa masalah perlu diselesaikan? | Dampak terukur atau konsekuensi jika masalah dibiarkan. |
| Solusi eksisting | Apa yang dilakukan saat ini dan apa kelemahannya? | Perbandingan proses atau produk yang sudah ada. |
| *State of the art* sederhana | Aplikasi/riset apa yang menjadi pembanding dan gap apa yang tersisa? | Tabel singkat dengan 2–3 pembanding. |
| Arah inovasi | Apa yang berbeda atau lebih cocok dari solusi yang ditawarkan? | Diferensiasi realistis dan dapat diwujudkan. |

**Red flag:** latar belakang masih dapat digunakan untuk hampir semua aplikasi tanpa perubahan berarti. Itu menandakan masalah terlalu generik.

## 7. Checkpoint 3: Tujuan dan Manfaat

| Aspek | Hal yang harus dipastikan | Contoh bukti/indikator |
|---|---|---|
| Tujuan produk | Tujuan menjawab masalah utama, bukan sekadar “membuat aplikasi”. | Hasil yang spesifik, misalnya mengurangi benturan jadwal atau mempercepat verifikasi jika sesuai proyek. |
| Tujuan teknis | Konsisten dengan lingkup dan arsitektur. | Fitur inti, integrasi, platform, dan otomasi yang benar-benar direncanakan. |
| Manfaat pengguna | Ada manfaat spesifik bagi pengguna utama. | Waktu lebih singkat, akses lebih mudah, atau lebih sedikit kesalahan. |
| Manfaat *stakeholder* | Ada manfaat bagi pengelola/organisasi. | Monitoring, audit trail, laporan, atau efisiensi pengelolaan. |
| Dampak dan keberlanjutan | Dampak dan pemanfaatan setelah MVP dapat dijelaskan. | Indikator dampak dan rencana penggunaan setelah MVP. |

Tujuan, manfaat, dan indikator dampak harus dapat ditelusuri ke masalah dan fitur yang dirancang.

## 8. Checkpoint 4: Batasan Perangkat Lunak

Hal-hal berikut harus disebutkan dengan jelas.

| Aspek | Yang harus ditulis |
|---|---|
| Aktor | Daftar aktor dan hak akses utama. |
| *In-scope* | Fitur MVP/prioritas yang pasti akan dibangun. |
| *Out-of-scope* | Fitur yang sengaja belum dibangun atau ditunda ke fase berikutnya. |
| Platform | Web, mobile, desktop, atau kombinasi, beserta alasan pilihan. |
| Data | Entitas utama yang disimpan/diproses dan sumber data. |
| Integrasi | Batas integrasi/API dan asumsi mengenai ketersediaannya. |
| Keterbatasan | Constraint waktu, SDM, infrastruktur, keamanan, privasi, dan lisensi. |

Lingkup tidak boleh terlalu besar. Bedakan fitur wajib untuk MVP dengan fitur yang hanya berupa rencana masa depan.

## 9. Checkpoint 5: Metodologi, WBS, Effort, dan Jadwal

Bagian ini perlu membuktikan bahwa tim mempunyai rencana pengembangan yang realistis, bukan sekadar ide produk.

### 9.1 Pemilihan metodologi

Metode dapat berupa Scrum, Scrumban, XP, Kanban, Prototyping, atau metode lain. Pilih berdasarkan karakteristik proyek, bukan sekadar karena metode sedang populer.

Proposal perlu menjelaskan:

- Mengapa metode tersebut sesuai dengan kebutuhan dan karakteristik proyek.
- Tahap pengembangan dari requirement hingga testing.
- Cara tim menangani perubahan kebutuhan, integrasi, evaluasi, dan revisi.

### 9.2 Work Breakdown Structure (WBS)

Pecah pekerjaan menjadi paket kerja yang dapat dikelola. Panduan menyarankan WBS minimal **2–3 tingkat**.

WBS harus berhubungan dengan komponen arsitektur. Contohnya, komponen autentikasi, API reservasi, antarmuka frontend, dan database perlu muncul sebagai paket kerja yang sesuai di WBS.

### 9.3 Estimasi effort

Estimasi harus realistis dan dicatat per tugas, menggunakan satuan konsisten seperti *person-hour* atau *person-day* (PD).

Kolom minimum tabel estimasi menurut contoh panduan:

| ID WBS | Paket kerja | Owner | Effort | Dependency | Output |
|---|---|---|---|---|---|
| Contoh: 1.3.1 | Authentication API | Anggota 1 | 3 PD | 1.2 | Endpoint login/token |
| Contoh: 1.3.2 | Reservation API | Anggota 2 | 5 PD | 1.2 | CRUD reservasi |
| Contoh: 1.4.1 | Frontend reservasi | Anggota 3 | 4 PD | 1.3.2 | Form dan daftar reservasi |

Baris di atas merupakan **contoh format dari panduan**, bukan estimasi universal untuk semua proyek.

### 9.4 Dependency dan jadwal

Pastikan:

- Urutan pekerjaan dan ketergantungan antar-task jelas.
- Jadwal sesuai kapasitas tiga anggota dan kalender kuliah.
- Ada milestone dan penanggung jawab (*owner*).
- Jadwal mencakup integrasi dan testing, bukan hanya coding.
- Ada buffer untuk revisi, integrasi, dan pengujian.
- Risiko utama serta dampaknya terhadap jadwal telah dipikirkan.

Artefak yang dapat digunakan meliputi diagram proses/timeline, WBS, tabel estimasi effort, tabel dependency, serta Gantt chart/jadwal milestone.

## 10. Checkpoint 6: Analisis Kebutuhan dan Desain Solusi

Checkpoint ini merupakan bagian inti proposal UTS. Nilai bukan ditentukan oleh banyaknya diagram saja, tetapi oleh **konsistensi antarartefak** dan kemampuan menelusuri kebutuhan hingga arsitektur.

### 10.1 Artefak desain dan kriteria kualitas

| Artefak | Hal yang diperiksa |
|---|---|
| Use Case Diagram | Aktor dan tujuan pengguna benar; setiap use case berhubungan dengan kebutuhan fungsional. |
| Activity Diagram | Alur utama, keputusan, dan alur alternatif masuk akal; diagram mewakili proses use case penting. |
| Sequence Diagram | Objek dan pesan sesuai dengan alur perilaku; tidak langsung menebak class tanpa menurunkan dari interaksi. |
| Class Diagram | Class, atribut, operasi, serta relasi berasal dari analisis perilaku dan konsisten dengan sequence/domain. |
| ERD | Entitas persisten, primary key/foreign key, dan kardinalitas relasi benar serta konsisten dengan class/domain. |
| Arsitektur | Gaya arsitektur cocok dengan kebutuhan dan constraint; komponen, koneksi, alasan, dan trade-off dijelaskan. |
| Component Diagram | Komponen implementasi dan dependency terlihat jelas, misalnya frontend, API/service, repository/database, atau struktur setara. |
| Rencana API | Untuk client-server/REST, resource dan operasi utama dirancang secara konseptual; belum harus diimplementasikan pada UTS. |

### 10.2 Traceability

Gunakan setidaknya satu tabel *traceability* yang menghubungkan requirement dengan model desain. Jika suatu requirement tidak dapat ditelusuri hingga desain, model dianggap belum lengkap.

Contoh kolom tabel:

| Requirement | Use Case | Activity | Sequence | Class | ERD | Komponen arsitektur |
|---|---|---|---|---|---|---|
| FR-01 | Login | AD-01 | SD-01 | User/Auth | users | Auth Service |
| FR-04 | Ajukan Reservasi | AD-04 | SD-04 | Reservation | reservations | Reservation Service |
| FR-05 | Approval | AD-05 | SD-05 | Reservation | reservations | Approval/Reservation |

Contoh di atas mengikuti pola yang ditunjukkan panduan. Nama diagram, class, tabel, serta komponen harus disesuaikan dengan rancangan proyek masing-masing.

### 10.3 Syarat lulus checkpoint 6

Minimal satu alur utama harus dapat ditelusuri secara lengkap dari:

**Requirement → Use Case → Activity → Sequence → Class/ERD → Komponen Arsitektur**

Jangan membuat diagram yang berdiri sendiri tanpa kaitan dengan requirement maupun diagram lainnya.

## 11. Kriteria Kesiapan Awal menuju GEMASTIK

Panduan merangkum enam kriteria penyisihan GEMASTIK XIX 2026 untuk Divisi Pengembangan Perangkat Lunak berikut.

| Kriteria | Bobot | Pertanyaan evaluasi |
|---|---:|---|
| Aspek inovasi | 20% | Apakah solusi memiliki kebaruan, baik solusi baru untuk masalah baru/lama maupun penerapan baru yang relevan? |
| Dampak dan keberlanjutan | 20% | Apakah dampak terhadap pengguna/masyarakat jelas dan berpotensi berkelanjutan? |
| UI, usability, dan UX | 20% | Apakah rancangan antarmuka serta pengalaman pengguna kuat? Pada UTS, aspek ini belum dinilai penuh karena mockup/implementasi berada setelah UTS. |
| Proses pengembangan | 20% | Apakah metodologi tepat, dijustifikasi, dan benar-benar digunakan? |
| Kesesuaian ide dengan perangkat lunak | 10% | Apakah fitur produk benar-benar menjawab ide dan masalah yang diangkat? |
| Urgensi masalah | 10% | Apakah masalah cukup penting dan didukung bukti? |

Menurut panduan, proposal dapat dinilai berpotensi kuat untuk dikembangkan menuju GEMASTIK apabila inovasi, dampak, proses pengembangan, kesesuaian ide-produk, dan urgensi telah berstatus GREEN. UI/usability/UX baru dapat divalidasi penuh setelah mockup dan implementasi dikembangkan.

Bobot di atas disajikan sebagai kriteria GEMASTIK yang dirangkum dalam panduan kelas; bedakan dengan rubrik operasional UTS pada Bagian 14.

## 12. Gate Final Proposal

Panduan menggunakan enam gate untuk memeriksa kesiapan proposal sebelum pengumpulan.

| Gate | Syarat minimum | Keputusan |
|---|---|---|
| G1 — Ide | Masalah nyata, pengguna jelas, solusi perangkat lunak tepat, dan scope realistis. | Lulus/Revisi |
| G2 — Judul | Skor judul ≥14/16 dan tidak ada skor 0 pada item kritis. | Lulus/Revisi |
| G3 — Konsistensi proposal | Tujuan, batasan, metodologi, dan desain mengacu pada masalah yang sama. | Lulus/Revisi |
| G4 — Traceability | Minimal satu alur utama dapat ditelusuri dari requirement hingga arsitektur. | Lulus/Revisi |
| G5 — Manajemen proyek | WBS, effort, dependency, jadwal, dan owner realistis untuk tiga orang. | Lulus/Revisi |
| G6 — Presentasi | Semua anggota memahami keseluruhan proposal, bukan hanya bagiannya sendiri. | Lulus/Revisi |

## 13. Presentasi dan Proposal Defense

### 13.1 Rekomendasi struktur presentasi 7 menit

| Bagian | Durasi | Isi utama |
|---|---:|---|
| Pembuka | 30 detik | Judul, tim, dan satu kalimat pernyataan masalah (*problem statement*). |
| Masalah dan solusi | 1,5 menit | Data/urgensi, pengguna, solusi, dan diferensiasi. |
| Metodologi dan rencana proyek | 1,5 menit | Metode, justifikasi, WBS, effort, dan jadwal. |
| Analisis dan desain | 2,5 menit | Use case, sequence, class/ERD, arsitektur, dan traceability. |
| Penutup | 1 menit | Nilai utama solusi, kelayakan, dan langkah berikutnya. |

Total: **7 menit per kelompok**. Presentasi yang disarankan dalam panduan adalah 8–10 slide.

### 13.2 Rekomendasi jadwal pelaksanaan daring

| Tahap | Durasi rekomendasi | Aktivitas |
|---|---:|---|
| Briefing dan presensi | 15 menit | Tata tertib, pengecekan audio, urutan presentasi, dan kesiapan file. |
| Presentasi tiap kelompok | 7 menit | Ketiga anggota wajib berpartisipasi. |
| Tanya jawab/proposal defense | 5 menit | Pertanyaan dapat diarahkan kepada anggota secara acak. |
| Penutupan | 15 menit | Rekap, arahan revisi, dan transisi menuju fase proyek. |

Panduan menyatakan skema 7 menit presentasi ditambah 5 menit tanya jawab cocok jika jumlah kelompok sekitar 10; dosen dapat menyesuaikan waktu berdasarkan jumlah kelompok.

### 13.3 Aturan tanya jawab

- Setiap anggota wajib hadir dan menjawab pertanyaan.
- Dosen dapat memilih anggota secara acak; pembagian bagian presentasi tidak membatasi jenis pertanyaan yang harus dikuasai.
- Mahasiswa harus mampu menunjukkan lokasi bukti dalam proposal atau diagram saat diminta.
- Jawaban “itu bagian teman saya” tidak dapat dijadikan alasan untuk tidak memahami rancangan tim.
- Jika tim menggunakan bantuan AI selama penyusunan, keputusan analisis dan desain tetap harus dapat dipertanggungjawabkan.

### 13.4 Contoh pertanyaan defense

1. Apa bukti bahwa masalah benar-benar terjadi dan cukup mendesak?
2. Apa pembeda solusi kalian dari aplikasi yang sudah ada?
3. Mengapa memilih metodologi tersebut dibandingkan Waterfall, Scrum, atau Kanban lainnya?
4. Tunjukkan satu requirement dan jejaknya sampai class/ERD/arsitektur.
5. Mengapa komponen dipisahkan? Apa trade-off keputusan arsitekturnya?
6. Jika waktu proyek dipangkas 30%, fitur apa yang tetap menjadi MVP?
7. Apakah estimasi effort sesuai kapasitas tiga anggota? Tunjukkan perhitungannya.
8. Jika fitur utama gagal diimplementasikan, apakah judul dan manfaat masih valid?

## 14. Rubrik Operasional UTS

Panduan memberi bobot **rekomendasi operasional** berikut agar penilaian UTS transparan. Dosen dapat menyesuaikannya; ini bukan bobot resmi tambahan GEMASTIK.

| Komponen | Bobot rekomendasi | Indikator |
|---|---:|---|
| Judul/positioning solusi | 5% | Spesifik, konsisten, dan tidak overclaim. |
| Latar belakang dan urgensi | 15% | Masalah nyata, bukti, gap, dan diferensiasi. |
| Tujuan, manfaat, dan batasan | 15% | Jelas, konsisten, dan realistis. |
| Metodologi + WBS + effort + jadwal | 20% | Justifikasi kuat dan rencana layak dilaksanakan. |
| Analisis kebutuhan dan desain solusi | 30% | Model benar, konsisten, dapat ditelusuri, dan arsitektur terjustifikasi. |
| Presentasi dan proposal defense | 15% | Komunikasi, penguasaan materi, dan kemampuan menjawab secara individual. |

## 15. Checklist Pengumpulan

Sebelum mengumpulkan, pastikan:

- [ ] Tim terdiri dari tiga mahasiswa dan nama/NIM seluruh anggota benar.
- [ ] Judul telah melewati Checkpoint 1 dan tidak overclaim.
- [ ] Proposal berisi poin a–f secara lengkap.
- [ ] Semua diagram dapat dibaca dengan jelas ketika PDF dibuka pada 100%.
- [ ] WBS, effort, dependency, owner, dan jadwal konsisten.
- [ ] Tabel traceability requirement → desain tersedia.
- [ ] File proposal telah dikonversi ke PDF dan dapat dibuka tanpa error.
- [ ] Bahan presentasi sudah diuji pada perangkat yang akan dipakai.
- [ ] Semua anggota memahami keseluruhan proposal.
- [ ] File dikumpulkan tepat waktu melalui LMS sesuai instruksi kelas.

### Rekomendasi penamaan file

**Proposal:**

```text
UTS_RPL_<Kelas>_<NamaTim>_<JudulSingkat>.pdf
```

Contoh:

```text
UTS_RPL_A_TimOrion_LabReserve.pdf
```

**Presentasi:**

```text
UTS_RPL_<Kelas>_<NamaTim>_<JudulSingkat>_Presentasi.pptx
```

## 16. Lembar Self-Assessment Tim

Panduan menyediakan lembar penilaian mandiri sebelum pengumpulan. Catat skor tim, bukti/halaman, dan tindakan revisi untuk setiap area.

| Area | Skor maksimum | Skor tim | Bukti/halaman | Aksi revisi |
|---|---:|---|---|---|
| Validasi ide dan urgensi | 10 |  |  |  |
| Judul proposal | 16 |  |  |  |
| Latar belakang | 14 |  |  |  |
| Tujuan dan manfaat | 10 |  |  |  |
| Batasan | 14 |  |  |  |
| Metodologi dan rencana proyek | 16 |  |  |  |
| Analisis dan desain solusi | 16 |  |  |  |

Pernyataan tim dalam panduan menekankan bahwa tim telah meninjau proposal, memastikan klaim dapat dipertanggungjawabkan, dan setiap anggota mampu menjelaskan hubungan antara masalah, solusi, metodologi, model desain, arsitektur, serta rencana proyek.

## 17. Ringkasan Praktis

Agar proposal UTS kuat, lakukan urutan kerja berikut:

1. **Validasi masalah:** cari bukti melalui observasi, wawancara, data, atau referensi; jangan hanya mengandalkan asumsi.
2. **Bandingkan solusi yang ada:** kaji sedikitnya 2–3 produk/aplikasi/riset untuk menemukan gap dan merumuskan diferensiasi.
3. **Kunci judul dan scope:** pastikan judul spesifik, tidak overclaim, dan fitur inti realistis untuk tiga orang dalam satu semester.
4. **Turunkan tujuan ke kebutuhan:** kebutuhan fungsional/nonfungsional harus mendukung masalah yang dirumuskan.
5. **Justifikasi metodologi:** jelaskan mengapa metode dipilih dan tunjukkan tahapan penerapannya.
6. **Susun WBS dan rencana kerja:** sertakan effort, dependency, owner, jadwal, milestone, dan buffer.
7. **Bangun desain yang konsisten:** setiap diagram berangkat dari kebutuhan dan terhubung ke diagram/komponen berikutnya.
8. **Tunjukkan traceability:** sekurang-kurangnya satu alur utama harus dapat ditelusuri lengkap dari requirement sampai arsitektur.
9. **Siapkan seluruh anggota untuk defense:** semua anggota harus mampu menjelaskan seluruh proposal, tidak hanya bagian tugas masing-masing.
10. **Periksa file dan pengumpulan:** pastikan proposal PDF dapat dibaca, presentasi telah diuji, lampiran kontribusi tersedia, dan pengumpulan mengikuti instruksi kelas.

### Sumber acuan yang tercantum dalam PDF

1. Rencana Pembelajaran Semester (RPS) Rekayasa Perangkat Lunak MK36 / INF153, Program Studi Informatika, Universitas Jambi, revisi 2026, khususnya Pertemuan 7–8 dan deskripsi proyek mata kuliah.
2. Panduan GEMASTIK XIX Tahun 2026, Divisi Pengembangan Perangkat Lunak: deskripsi kompetisi, struktur proposal, ketentuan babak penyisihan, dan kriteria penilaian.
