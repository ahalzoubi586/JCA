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
        Schema::table('trips', function (Blueprint $table) {
            $table->timestamp('driver_last_read_at')->nullable();
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->timestamp('last_read_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('trips', function (Blueprint $table) {
            $table->dropColumn('driver_last_read_at');
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('last_read_at');
        });
    }
};
