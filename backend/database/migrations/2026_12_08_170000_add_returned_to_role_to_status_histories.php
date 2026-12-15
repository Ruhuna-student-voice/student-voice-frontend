<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('status_histories', function (Blueprint $table) {
            $table->string('returned_to_role')->nullable()->index();
        });
    }

    public function down(): void
    {
        Schema::table('status_histories', function (Blueprint $table) {
            $table->dropIndex(['returned_to_role']);
            $table->dropColumn('returned_to_role');
        });
    }
};
