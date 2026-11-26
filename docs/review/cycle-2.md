# Review dan Retrospektif Cycle 2 - Alur Pembelajaran

- **Tanggal sesi:** Kamis, 26 November 2026
- **Peserta:** M. Faris Daffarindra (@Faris0520), Novindra Augustiar (@Vindra999), Diky Bintang Pamungkas (@Pamungkas584)
- **Periode cycle (rencana):** Sabtu, 7 November 2026 – Jumat, 20 November 2026. Milestone 2 jatuh tempo 21 November 2026.
- **Dasar notulen:** Status issue dan pull request di GitHub `Faris0520/chillcode`, dibaca 25 November 2026.
- **Issue terkait:** [#18](https://github.com/Faris0520/chillcode/issues/18)

## 1. Issue selesai

Tujuh issue fitur Milestone 2 berstatus *closed* dan pull request-nya sudah *merged*.

| Issue | Judul | PIC | PR | Ditutup (WIB) |
|---|---|---|---|---|
| [#11](https://github.com/Faris0520/chillcode/issues/11) | Buat peta belajar dan penguncian konten | Diky | [#43](https://github.com/Faris0520/chillcode/pull/43) | 15 Nov 2026 |
| [#12](https://github.com/Faris0520/chillcode/issues/12) | Implementasikan LessonPlayer | Faris | [#46](https://github.com/Faris0520/chillcode/pull/46) | 17 Nov 2026 |
| [#14](https://github.com/Faris0520/chillcode/issues/14) | Implementasikan AnswerChecker dan unit test | Faris | [#47](https://github.com/Faris0520/chillcode/pull/47) | 17 Nov 2026 |
| [#13](https://github.com/Faris0520/chillcode/issues/13) | Buat komponen UI empat tipe soal | Faris, Novindra | [#48](https://github.com/Faris0520/chillcode/pull/48) | 20 Nov 2026 |
| [#15](https://github.com/Faris0520/chillcode/issues/15) | Implementasikan bantuan terjemahan bertingkat | Diky | [#49](https://github.com/Faris0520/chillcode/pull/49) | 22 Nov 2026 |
| [#17](https://github.com/Faris0520/chillcode/issues/17) | Lanjutkan penulisan materi, soal, dan istilah | Novindra | [#52](https://github.com/Faris0520/chillcode/pull/52) | 22 Nov 2026 |
| [#16](https://github.com/Faris0520/chillcode/issues/16) | Buat LessonCompletionService | Diky | [#53](https://github.com/Faris0520/chillcode/pull/53) | 25 Nov 2026 |

[#15](https://github.com/Faris0520/chillcode/issues/15), [#17](https://github.com/Faris0520/chillcode/issues/17), dan [#16](https://github.com/Faris0520/chillcode/issues/16) di-merge sesudah Jumat, 20 November 2026.

[#17](https://github.com/Faris0520/chillcode/issues/17) mengisi Unit 1–2 lewat `ContentSeeder`: 6 pelajaran, 48 soal, 23 istilah. `tests/Feature/ContentValidityTest.php` memeriksa seeder idempoten, kunci jawaban, empat tipe soal pada tiap pelajaran, dan penjelasan. Lima kotak centang di badan issue #17 masih kosong.

## 2. Issue tidak selesai

| Issue | Judul | Status sekarang | Alasan |
|---|---|---|---|
| [#18](https://github.com/Faris0520/chillcode/issues/18) | Review dan retrospektif siklus 2 | Terbuka di Milestone 2, assignee Faris | Notulen masih draf di `docs/review/cycle-2.md` dan belum di-merge. Issue ini tetap issue review siklus 2. |

## 3. Hasil demo

Learner baru membuka [`/learn`](../../routes/web.php). `ProgressService` menandai pelajaran pertama `unlocked` dan pelajaran sesudahnya `locked` sampai semua pelajaran sebelumnya lulus. Pelajaran pertama di seeder adalah Unit 1 Pelajaran 1, "Your First Program" (`database/seeders/Content/Unit1Seeder.php`). Unit itu bertingkat `full`.

| Yang ada di jalur | Issue | Hasil |
|---|---|---|
| Peta `/learn`: materi pertama terbuka, materi berikutnya terkunci | [#11](https://github.com/Faris0520/chillcode/issues/11) | Ada di `app/Http/Controllers/LearnController.php`, `app/Services/ProgressService.php`, `resources/js/pages/Learn/Map.tsx`, dan `tests/Feature/LearnTest.php` |
| Materi terbuka: markdown dan contoh kode, tanpa kunci jawaban | [#12](https://github.com/Faris0520/chillcode/issues/12) | Ada di `app/Http/Controllers/LessonController.php`, `resources/js/pages/Lessons/Show.tsx`, dan `tests/Feature/LessonPlayerTest.php`. URL materi terkunci kembali ke `/learn` |
| Empat tipe soal pada pelajaran yang sama: pilihan ganda, susun kode, isi rumpang, cari bug | [#13](https://github.com/Faris0520/chillcode/issues/13), [#14](https://github.com/Faris0520/chillcode/issues/14) | Ada di `resources/js/components/Question/QuestionRenderer.tsx` dan `app/Services/AnswerChecker.php`. "Your First Program" memuat keempat tipe (`ContentValidityTest`) |
| Jawaban salah diulang sekali di akhir; jawaban ketiga ditolak | [#12](https://github.com/Faris0520/chillcode/issues/12), [#14](https://github.com/Faris0520/chillcode/issues/14) | Ada di `LessonAttemptController` dan antrean di `Lessons/Show.tsx`. Tercakup `LessonPlayerTest` |
| Ringkasan kelulusan. Ambang 70% dari jawaban benar pada putaran pertama. Ulangan tidak menaikkan akurasi | [#16](https://github.com/Faris0520/chillcode/issues/16) | Ada di `app/Services/LessonCompletionService.php` dan layar ringkasan `Lessons/Show.tsx` |
| Lulus membuka materi berikutnya | [#11](https://github.com/Faris0520/chillcode/issues/11), [#16](https://github.com/Faris0520/chillcode/issues/16) | Ada di `ProgressService::lessonStatus()` dan tes `test_complete_marks_passing_attempt_unlocks_next_lesson_and_adds_terms`. Tombol "Pelajaran berikutnya" hanya tampil bila `passed` |
| Terjemahan bertingkat | [#15](https://github.com/Faris0520/chillcode/issues/15) | `full` tampil langsung (Unit 1). `partial` lewat tombol "Lihat terjemahan" (Unit 2). `minimal` menyorot istilah. Kode dan `tests/Feature/TieredTranslationTest.php` mencakup ketiganya. Seeder belum punya pelajaran Unit 4, jadi tingkat `minimal` belum bisa dijalani dari data seed |

Skor, rekaman layar, dan hasil tontonan demo belum tercatat.

## 4. Hambatan teknis

- Tidak ada hambatan teknis yang signifikan

## 5. Hambatan UX

- Kotak ringkasan menampilkan "+0 XP". Layar juga tidak menjelaskan bahwa akurasi hanya dihitung dari putaran pertama. Pesan ulangan hanya berbunyi "Soal ini diulang sekali di akhir."
- Dari `/learn`, navigasi bawah membuka Kamus, Review, Dashboard, dan Profil. Keempat halaman masih placeholder: `resources/js/pages/dictionary.tsx`, `review.tsx`, `dashboard.tsx`, dan `profile.tsx`.

## 6. Retrospektif

**Yang berjalan baik**

- [#11](https://github.com/Faris0520/chillcode/issues/11) sampai [#17](https://github.com/Faris0520/chillcode/issues/17) ditutup oleh pull request yang sudah di-merge.
- Jalur satu pelajaran punya tes fitur untuk peta, pemutar, empat tipe soal, ulangan, ringkasan, pembukaan materi berikutnya, dan terjemahan bertingkat.

**Yang perlu diperbaiki**

- Teks ringkasan kelulusan tidak mengikuti data yang benar-benar disimpan (target harian dan XP).
- Judul konten seeder dan outline belum sama.


## 7. Keputusan prioritas Cycle 3 - Fitur dan Deployment

Periode rencana Cycle 3: Sabtu, 21 November 2026 - Jumat, 4 Desember 2026. Review [#29](https://github.com/Faris0520/chillcode/issues/29) dijadwalkan Jumat, 4 Desember 2026.

| Urutan | Issue | Judul | Priority di issue | Isi |
|---|---|---|---|---|
| 1 | [#19](https://github.com/Faris0520/chillcode/issues/19) | Buat kamus global dan penyimpanan istilah pribadi | High | Kamus global dan kamus pribadi di `/dictionary` |
| 2 | [#20](https://github.com/Faris0520/chillcode/issues/20) | Implementasikan LeitnerService | High | Kotak Leitner, jatuh tempo, dan unit test |
| 3 | [#21](https://github.com/Faris0520/chillcode/issues/21) | Buat UI sesi review istilah | High | Sesi ulang istilah di `/review`, paling banyak 10 istilah |
| 4 | [#22](https://github.com/Faris0520/chillcode/issues/22) | Implementasikan XpService dan level pengguna | High | XP dan level pada `users` |
| 5 | [#23](https://github.com/Faris0520/chillcode/issues/23) | Implementasikan target harian dan streak | Medium | Aktivitas harian dan streak, batas hari WIB |
| 6 | [#24](https://github.com/Faris0520/chillcode/issues/24) | Implementasikan BadgeService dan delapan lencana | Medium | Delapan lencana dan tampilannya di profil |
| 7 | [#25](https://github.com/Faris0520/chillcode/issues/25) | Buat dashboard progres dan profil learner | High | `/dashboard` dan profil learner |
| 8 | [#26](https://github.com/Faris0520/chillcode/issues/26) | Lengkapi konten empat unit dan dua belas pelajaran | High | Unit 3–4, plus revisi Unit 1–2. Estimasi di issue masih "Perlu disepakati" |
| 9 | [#27](https://github.com/Faris0520/chillcode/issues/27) | Buat statistik ringkas admin | Low | Widget statistik di `/admin` |
| 10 | [#28](https://github.com/Faris0520/chillcode/issues/28) | Unit/feature test dan deployment VPS | High | Tes service yang masih kurang, lalu VPS dengan HTTPS |
| 11 | [#29](https://github.com/Faris0520/chillcode/issues/29) | Review dan retrospektif siklus 3 | Medium | Review akhir Cycle 3 |
