<?php

namespace App\Enums;

enum QuestionType: string
{
    case MultipleChoice = 'multiple_choice';
    case ArrangeCode = 'arrange_code';
    case FillBlank = 'fill_blank';
    case FindBug = 'find_bug';
}
