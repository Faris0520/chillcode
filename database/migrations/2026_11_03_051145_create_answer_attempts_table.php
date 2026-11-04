<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('answer_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_attempt_id')->constrained()->cascadeOnDelete();
            $table->foreignId('question_id')->constrained()->restrictOnDelete();
            $table->json('answer');
            $table->boolean('is_correct');
            $table->boolean('is_retry')->default(false);
            $table->timestamps();

            $table->unique(['lesson_attempt_id', 'question_id', 'is_retry']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('answer_attempts');
    }
};
