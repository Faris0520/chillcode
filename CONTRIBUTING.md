# Panduan Kontribusi ChillCode

Dokumen ini berlaku untuk seluruh anggota tim ChillCode (Kelompok 7).

## Alur kerja
1. Ambil issue dari board dengan status Ready. Batas WIP maksimal dua item aktif per orang.
2. Pindahkan issue ke In Progress, lalu buat branch dari `main`.
3. Kerjakan, buka Pull Request, dan pindahkan issue ke Review.
4. Setelah disetujui dan di-merge, issue pindah ke Done.

## Aturan branch
- `main` adalah branch utama dan tidak boleh di-push langsung.
- Nama branch: `<tipe>/<nomor-issue>-<deskripsi-singkat>`, contoh `feat/12-materi-player`.
- Tipe yang dipakai: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.
- Satu branch untuk satu issue. Hapus branch setelah di-merge.

## Aturan commit
- Format: `<tipe>(<ruang lingkup>): <ringkasan>`, contoh `feat(materi): tambah MateriPlayer`.
- Ringkasan memakai huruf kecil, bentuk perintah, dan tidak lebih dari 72 karakter.
- Satu commit berisi satu perubahan yang utuh. Rujuk issue di badan commit bila perlu, contoh `Refs #12`.

## Pull Request dan review
- Gunakan template PR dan tulis `Closes #<nomor>` agar issue tertutup otomatis.
- Setiap PR ditinjau minimal satu anggota lain sebelum digabung. Penulis PR tidak boleh menyetujui PR sendiri.
- Reviewer memeriksa kesesuaian dengan acceptance criteria, kejelasan kode, test, dan tampilan pada 360 px.
- Selesaikan komentar review, lalu minta review ulang. Gabungkan dengan squash merge.
- Perubahan besar sebaiknya dipecah supaya PR mudah ditinjau.

## Definition of Done
Sebuah issue dianggap selesai bila:
- Requirement dan acceptance criteria terpenuhi.
- Lulus code review.
- Test layanan domain tersedia dan lulus.
- Tampilan sudah diuji pada lebar 360 px.
- Perubahan sudah di-merge ke `main`.

## Standar kode
- Aturan bisnis (penilaian, XP, streak, Leitner, lencana) ditulis di service class di `App\Services`, bukan di controller atau komponen UI.
- Ikuti gaya kode Laravel (PSR-12) dan jalankan formatter sebelum commit.
- Jangan commit file `.env`, kunci, atau data pribadi.

## Perubahan kebutuhan
Permintaan baru masuk Backlog. Perubahan prioritas dibahas pada review akhir siklus. Fitur berprioritas Could dikurangi lebih dulu bila waktu tidak cukup.
