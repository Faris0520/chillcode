<?php

namespace App\Enums;

enum TranslationLevel: string
{
    case Full = 'full';
    case Partial = 'partial';
    case Minimal = 'minimal';

    public function label(): string
    {
        return match ($this) {
            self::Full => 'Penuh',
            self::Partial => 'Sebagian',
            self::Minimal => 'Minimal',
        };
    }

    public function learnerDescription(): string
    {
        return match ($this) {
            self::Full => 'Terjemahan tampil langsung di bawah teks Inggris.',
            self::Partial => 'Terjemahan tersembunyi sampai learner menekan Lihat terjemahan.',
            self::Minimal => 'Tidak ada terjemahan penuh. Istilah kamus disorot dan bisa diketuk.',
        };
    }
}
