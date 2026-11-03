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
        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->enum('type', ['multiple_choice', 'arrange_code', 'fill_blank', 'find_bug']);
            $table->text('question');
            $table->text('question_translation')->nullable();
            $table->json('options')->nullable();
            $table->json('answer_key');
            $table->text('explanation');
            $table->text('explanation_translation')->nullable();
            $table->unsignedInteger('position');
            $table->timestamps();

            $table->index(['lesson_id', 'position']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
