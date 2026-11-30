<?php

namespace App\Models;

use Database\Factories\TermFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Term extends Model
{
    /** @use HasFactory<TermFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'term',
        'slug',
        'meaning',
        'definition',
        'example',
    ];

    /**
     * @return BelongsToMany<Lesson, $this>
     */
    public function lessons(): BelongsToMany
    {
        return $this->belongsToMany(Lesson::class, 'lesson_term');
    }

    /**
     * @return HasMany<UserTerm, $this>
     */
    public function userTerms(): HasMany
    {
        return $this->hasMany(UserTerm::class);
    }
}
