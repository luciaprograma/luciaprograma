<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('lang', 5)->default('es');
            $table->string('ip', 45)->nullable();
            // en_conversacion | completo | contactado | presupuestado | descartado
            $table->string('status', 20)->default('en_conversacion')->index();
            $table->string('nombre')->nullable();
            $table->string('contacto')->nullable();
            $table->string('rubro')->nullable();
            $table->text('resumen_cliente')->nullable();
            $table->json('ficha')->nullable();
            $table->unsignedSmallInteger('user_messages')->default(0);
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('lead_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('lead_id')->constrained()->cascadeOnDelete();
            $table->string('role', 10); // user | assistant
            $table->json('content');    // texto o bloques de contenido de la API
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lead_messages');
        Schema::dropIfExists('leads');
    }
};
