# Review dan Retrospektif Cycle 3 - Fitur dan Deployment

- **Tanggal sesi:** 7 Desember 2026
- **Peserta:** M. Faris Daffarindra (@Faris0520), Novindra Augustiar (@Vindra999), Diky Bintang Pamungkas (@Pamungkas584).
- **Periode cycle (rencana):** Sabtu, 21 November 2026 sampai Sabtu, 5 Desember 2026.
- **Dasar notulen:** Status issue dan pull request di GitHub `Faris0520/chillcode`.
- **Issue terkait:** [#29](https://github.com/Faris0520/chillcode/issues/29)

## 1. Issue selesai


| Issue | Judul | PIC | PR | Ditutup (WIB) |
|---|---|---|---|---|
| [#19](https://github.com/Faris0520/chillcode/issues/19) | Buat kamus global dan penyimpanan istilah pribadi | Faris, Diky | [#55](https://github.com/Faris0520/chillcode/pull/55) | 1 Des 2026 |
| [#24](https://github.com/Faris0520/chillcode/issues/24) | Implementasikan BadgeService dan delapan lencana | Novindra | [#57](https://github.com/Faris0520/chillcode/pull/57) | 1 Des 2026 |
| [#25](https://github.com/Faris0520/chillcode/issues/25) | Buat dashboard progres dan profil learner | Novindra | [#56](https://github.com/Faris0520/chillcode/pull/56) | 1 Des 2026 |
| [#21](https://github.com/Faris0520/chillcode/issues/21) | Buat UI sesi review istilah | Novindra | [#58](https://github.com/Faris0520/chillcode/pull/58), [#59](https://github.com/Faris0520/chillcode/pull/59) | 1 Des 2026 |
| [#20](https://github.com/Faris0520/chillcode/issues/20) | Implementasikan LeitnerService | Faris, Diky | [#60](https://github.com/Faris0520/chillcode/pull/60) | 2 Des 2026 |
| [#22](https://github.com/Faris0520/chillcode/issues/22) | Implementasikan XpService dan level pengguna | Faris, Diky | [#61](https://github.com/Faris0520/chillcode/pull/61) | 3 Des 2026 |
| [#23](https://github.com/Faris0520/chillcode/issues/23) | Implementasikan target harian dan streak | Faris, Diky | [#63](https://github.com/Faris0520/chillcode/pull/63) | 4 Des 2026 |
| [#27](https://github.com/Faris0520/chillcode/issues/27) | Buat statistik ringkas admin | Diky | [#64](https://github.com/Faris0520/chillcode/pull/64) | 4 Des 2026 |
| [#26](https://github.com/Faris0520/chillcode/issues/26) | Lengkapi konten empat unit dan dua belas pelajaran | Novindra | [#66](https://github.com/Faris0520/chillcode/pull/66) | 6 Des 2026 |


## 2. Issue tidak selesai

| Issue | Judul | Status sekarang | Alasan |
|---|---|---|---|
| [#28](https://github.com/Faris0520/chillcode/issues/28) | Unit/feature test dan deployment VPS | Issue ditutup 4 Des 2026, judul diubah menjadi `[Cancel]`, proyek GitHub berstatus Done | Issue tidak dilanjutkan karena deploy nanti memakai InfinityFree, tidak jadi memakai VPS. |


## 3. Hasil demo

| Yang diminta di demo | Issue | Jejak di repo |
| :--- | :--- | :--- |
| Alur belajar: peta, materi, kelulusan, dan pembukaan materi berikutnya | [#11](https://github.com/Faris0520/chillcode/issues/11), [#12](https://github.com/Faris0520/chillcode/issues/12), [#16](https://github.com/Faris0520/chillcode/issues/16) | Sudah *merged* pada Cycle 2 |
| Kamus global dan istilah pribadi | [#19](https://github.com/Faris0520/chillcode/issues/19) | [#55](https://github.com/Faris0520/chillcode/pull/55) |
| Review Leitner (maksimal 10 istilah per sesi) | [#20](https://github.com/Faris0520/chillcode/issues/20), [#21](https://github.com/Faris0520/chillcode/issues/21) | [#58](https://github.com/Faris0520/chillcode/pull/58), [#60](https://github.com/Faris0520/chillcode/pull/60) |
| XP dan level | [#22](https://github.com/Faris0520/chillcode/issues/22) | [#61](https://github.com/Faris0520/chillcode/pull/61) |
| Target harian dan streak | [#23](https://github.com/Faris0520/chillcode/issues/23) | [#63](https://github.com/Faris0520/chillcode/pull/63) |
| Delapan lencana di profil | [#24](https://github.com/Faris0520/chillcode/issues/24) | [#57](https://github.com/Faris0520/chillcode/pull/57) |
| Dashboard dan profil learner | [#25](https://github.com/Faris0520/chillcode/issues/25) | [#56](https://github.com/Faris0520/chillcode/pull/56) |
| Statistik admin | [#27](https://github.com/Faris0520/chillcode/issues/27), [#62](https://github.com/Faris0520/chillcode/issues/62) | [#64](https://github.com/Faris0520/chillcode/pull/64), [#67](https://github.com/Faris0520/chillcode/pull/67) |
| Konten 4 unit dan 12 pelajaran | [#26](https://github.com/Faris0520/chillcode/issues/26) | [#66](https://github.com/Faris0520/chillcode/pull/66) |

## 4. Hambatan teknis

- Deploy VPS tidak dikerjakan, karena target deploy beralih ke InfinityFree.

## 5. Hambatan UX

- [#65](https://github.com/Faris0520/chillcode/pull/65). Banner target harian yang memakai data dummy, risiko scroll horizontal 360 px pada popover peta belajar, dan badge review yang selisih hari pada pukul 00.00 sampai 06.59 WIB.

## 6. Retrospektif

**Yang berjalan baik**

- [#19](https://github.com/Faris0520/chillcode/issues/19) sampai [#25](https://github.com/Faris0520/chillcode/issues/25), plus [#27](https://github.com/Faris0520/chillcode/issues/27), ditutup pada 5 Desember 2026.
- Service XP, streak, Leitner, lencana, dan progres punya berkas uji di `tests/Unit/`.

**Yang perlu diperbaiki**
- Tidak ada


## 7. Keputusan prioritas Cycle 4 - Pengujian dan Evaluasi

Periode rencana Cycle 4: 5 sampai 8 Desember 2026. Sebelumnya periode rencana Cycle 4 adalah 5 sampai 18 Desember 2026, tapi dikarenakan deadline pengumpulan nya dimajukan ke 8 Desember 2026, maka periode rencana Cycle 4 juga dimajukan.

List issue rencana Cycle 4 bisa dilihat di Github Projects.