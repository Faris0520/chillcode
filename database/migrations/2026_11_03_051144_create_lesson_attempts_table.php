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
        Schema::create('lesson_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('lesson_id')->constrained()->restrictOnDelete();
            $table->unsignedInteger('attempt_number');
            $table->unsignedInteger('total_questions');
            $table->unsignedInteger('correct_count')->default(0);
            $table->decimal('accuracy', 5, 2)->nullable();
            $table->boolean('passed')->nullable();
            $table->unsignedInteger('xp_earned')->default(0);
            $table->unsignedInteger('translation_open_count')->default(0);
            $table->timestamp('started_at');
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'lesson_id', 'attempt_number']);
            $table->index(['user_id', 'lesson_id', 'passed']);
            $table->index(['lesson_id', 'completed_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lesson_attempts');
    }
};
