<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('complaints', function ($t) {
            foreach (['category', 'location', 'qr_hash', 'ratings'] as $key) {
                $t->string($key)->nullable();
            }
            $t->timestamp('resolved_at')->nullable();
        });
        Schema::create('voice_events', function ($t) {
            $t->id();
            $t->unsignedBigInteger('case_id')->nullable()->index();
            $t->string('actor');
            $t->string('action');
            $t->timestamp('created_at');
        });
        Schema::create('voice_settings', function ($t) {
            $t->string('name')->primary();
            $t->text('value');
        });
        Schema::table('users', fn ($t) => $t->unsignedBigInteger('seen')->default(0));
    }

    public function down(): void
    {
        Schema::drop('voice_events');
        Schema::drop('voice_settings');
        Schema::table('users', fn ($t) => $t->dropColumn('seen'));
        Schema::table('complaints', fn ($t) => $t->dropColumn(['category', 'location', 'qr_hash', 'ratings', 'resolved_at']));
    }
};
