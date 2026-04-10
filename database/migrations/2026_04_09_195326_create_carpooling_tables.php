<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Note: Using MySQL, lat/lng stored as decimal(10,7) for geospatial queries

        // Extend users table
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 20)->nullable()->unique();
            $table->enum('gender', ['male', 'female'])->nullable();
            $table->enum('role', ['driver', 'passenger', 'both'])->default('both');
            $table->string('avatar')->nullable();
            $table->string('id_document')->nullable();
            $table->boolean('is_verified')->default(false);
            $table->decimal('rating_avg', 3, 2)->default(0);
            $table->integer('rating_count')->default(0);
            $table->text('bio')->nullable();
            $table->string('city')->nullable();
        });

        // Vehicles
        Schema::create('vehicles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('make');
            $table->string('model');
            $table->smallInteger('year');
            $table->string('color');
            $table->string('plate_number', 20)->unique();
            $table->tinyInteger('seats_count')->default(4);
            $table->string('image')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Trips
        Schema::create('trips', function (Blueprint $table) {
            $table->id();
            $table->foreignId('driver_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('vehicle_id')->constrained()->cascadeOnDelete();
            $table->string('from_name');
            $table->string('to_name');
            $table->decimal('from_lat', 10, 7);
            $table->decimal('from_lng', 10, 7);
            $table->decimal('to_lat', 10, 7);
            $table->decimal('to_lng', 10, 7);
            $table->timestamp('departure_time');
            $table->timestamp('return_time')->nullable();
            $table->tinyInteger('available_seats');
            $table->tinyInteger('booked_seats')->default(0);
            $table->decimal('price_per_seat', 8, 2);
            $table->boolean('is_women_only')->default(false);
            $table->enum('status', ['active', 'full', 'cancelled', 'completed'])->default('active');
            $table->enum('recurrence_type', ['none', 'daily', 'weekly'])->default('none');
            $table->json('recurrence_days')->nullable(); // [0,1,2,3,4] for Sun-Thu
            $table->date('recurrence_end_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        // Trip Waypoints
        Schema::create('trip_waypoints', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trip_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('description')->nullable();
            $table->decimal('lat', 10, 7);
            $table->decimal('lng', 10, 7);
            $table->tinyInteger('order')->default(0);
            $table->timestamps();
        });

        // Bookings
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trip_id')->constrained()->cascadeOnDelete();
            $table->foreignId('passenger_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('waypoint_id')->nullable()->constrained('trip_waypoints')->nullOnDelete();
            $table->tinyInteger('seats_count')->default(1);
            $table->decimal('total_price', 8, 2);
            $table->enum('status', ['pending', 'confirmed', 'cancelled', 'completed'])->default('pending');
            $table->enum('payment_method', ['cash', 'cliq', 'zaincash'])->default('cash');
            $table->string('payment_reference')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->timestamps();
        });

        // Ratings
        Schema::create('ratings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('rater_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('ratee_id')->constrained('users')->cascadeOnDelete();
            $table->tinyInteger('rating'); // 1-5
            $table->text('comment')->nullable();
            $table->enum('type', ['driver_to_passenger', 'passenger_to_driver']);
            $table->timestamps();
            $table->unique(['booking_id', 'rater_id', 'type']);
        });

        // Messages (Group Chat per Trip)
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trip_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
            $table->text('body');
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });

        // Notifications
        Schema::create('trip_notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type');
            $table->json('data');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trip_notifications');
        Schema::dropIfExists('messages');
        Schema::dropIfExists('ratings');
        Schema::dropIfExists('bookings');
        Schema::dropIfExists('trip_waypoints');
        Schema::dropIfExists('trips');
        Schema::dropIfExists('vehicles');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone', 'gender', 'role', 'avatar', 'id_document', 'is_verified', 'rating_avg', 'rating_count', 'bio', 'city']);
        });
    }
};
