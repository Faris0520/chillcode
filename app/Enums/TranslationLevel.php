<?php

namespace App\Enums;

enum TranslationLevel: string
{
    case Full = 'full';
    case Partial = 'partial';
    case Minimal = 'minimal';
}
