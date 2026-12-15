<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The original reg_no foreign key already stores students.id.
        Schema::table('otp_codes', fn (Blueprint $t) => $t->renameColumn('reg_no', 'student_id'));
        Schema::table('otp_codes', function (Blueprint $t) {
            $t->string('purpose')->default('submit');
            $t->index(['student_id', 'purpose']);
        });
        Schema::table('status_histories', function (Blueprint $t) {
            $t->string('student_action')->nullable();
            $t->json('attachment_names')->nullable();
        });
        Schema::table('users', fn (Blueprint $t) => $t->string('role')->default('inactive')->change());
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $t) => $t->string('role')->default('chairperson')->change());
        Schema::table('status_histories', fn (Blueprint $t) => $t->dropColumn(['student_action', 'attachment_names']));
        Schema::table('otp_codes', function (Blueprint $t) {
            $t->dropIndex(['student_id', 'purpose']);
            $t->dropColumn('purpose');
        });
        Schema::table('otp_codes', fn (Blueprint $t) => $t->renameColumn('student_id', 'reg_no'));
    }
};
