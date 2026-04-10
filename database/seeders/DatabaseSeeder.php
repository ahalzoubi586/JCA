<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Message;
use App\Models\Rating;
use App\Models\Trip;
use App\Models\TripNotification;
use App\Models\TripWaypoint;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RolesAndPermissionsSeeder::class);

        // ─────────────────────────────────────────────────────
        // USERS
        // ─────────────────────────────────────────────────────

        // Admin
        $admin = User::create([
            'name'         => 'مدير المنصة',
            'email'        => 'admin@wasalni.jo',
            'password'     => Hash::make('password'),
            'phone'        => '0700000000',
            'gender'       => 'male',
            'role'         => 'both',
            'is_verified'  => true,
            'rating_avg'   => 4.9,
            'rating_count' => 5,
            'city'         => 'عمان',
            'bio'          => 'مدير منصة وصّلني',
        ]);
        $admin->assignRole('admin');

        // Driver 1 — Male, verified, Zarqa
        $driver1 = User::create([
            'name'         => 'أحمد الزرقاوي',
            'email'        => 'driver@wasalni.jo',
            'password'     => Hash::make('password'),
            'phone'        => '0791234567',
            'gender'       => 'male',
            'role'         => 'driver',
            'is_verified'  => true,
            'rating_avg'   => 4.8,
            'rating_count' => 23,
            'city'         => 'الزرقاء',
            'bio'          => 'سائق محترف - رحلات يومية الزرقاء ↔ عمان',
        ]);
        $driver1->assignRole('driver');

        // Driver 2 — Female, verified
        $driver2 = User::create([
            'name'         => 'سارة العبادي',
            'email'        => 'sara@wasalni.jo',
            'password'     => Hash::make('password'),
            'phone'        => '0799876543',
            'gender'       => 'female',
            'role'         => 'both',
            'is_verified'  => true,
            'rating_avg'   => 5.0,
            'rating_count' => 11,
            'city'         => 'عمان',
            'bio'          => 'رحلات نسائية آمنة ومريحة',
        ]);
        $driver2->assignRole('driver');

        // Driver 3 — Male, not verified yet (pending)
        $driver3 = User::create([
            'name'         => 'خالد المومني',
            'email'        => 'khalid@wasalni.jo',
            'password'     => Hash::make('password'),
            'phone'        => '0771122334',
            'gender'       => 'male',
            'role'         => 'driver',
            'is_verified'  => false,
            'id_document'  => 'id-documents/3/pending.jpg',
            'rating_avg'   => 0,
            'rating_count' => 0,
            'city'         => 'إربد',
        ]);
        $driver3->assignRole('driver');

        // Passenger 1 — Male
        $passenger1 = User::create([
            'name'         => 'يوسف مراد',
            'email'        => 'passenger@wasalni.jo',
            'password'     => Hash::make('password'),
            'phone'        => '0785551234',
            'gender'       => 'male',
            'role'         => 'passenger',
            'is_verified'  => true,
            'rating_avg'   => 4.5,
            'rating_count' => 8,
            'city'         => 'الزرقاء',
        ]);
        $passenger1->assignRole('passenger');

        // Passenger 2 — Female
        $passenger2 = User::create([
            'name'         => 'نور الحسن',
            'email'        => 'noor@wasalni.jo',
            'password'     => Hash::make('password'),
            'phone'        => '0793334455',
            'gender'       => 'female',
            'role'         => 'passenger',
            'is_verified'  => true,
            'rating_avg'   => 5.0,
            'rating_count' => 3,
            'city'         => 'عمان',
        ]);
        $passenger2->assignRole('passenger');

        // Passenger 3 — Male (both driver+passenger)
        $passenger3 = User::create([
            'name'         => 'رامي القضاة',
            'email'        => 'rami@wasalni.jo',
            'password'     => Hash::make('password'),
            'phone'        => '0796667788',
            'gender'       => 'male',
            'role'         => 'both',
            'is_verified'  => true,
            'rating_avg'   => 4.2,
            'rating_count' => 6,
            'city'         => 'عمان',
        ]);
        $passenger3->assignRole('passenger');

        // ─────────────────────────────────────────────────────
        // VEHICLES
        // ─────────────────────────────────────────────────────

        $v1 = Vehicle::create([
            'user_id'      => $driver1->id,
            'make'         => 'Toyota',
            'model'        => 'Corolla',
            'year'         => 2021,
            'color'        => 'أبيض',
            'plate_number' => '22-3456',
            'seats_count'  => 4,
            'is_active'    => true,
        ]);

        $v2 = Vehicle::create([
            'user_id'      => $driver2->id,
            'make'         => 'Kia',
            'model'        => 'Sportage',
            'year'         => 2023,
            'color'        => 'رمادي',
            'plate_number' => '55-789',
            'seats_count'  => 5,
            'is_active'    => true,
        ]);

        $v3 = Vehicle::create([
            'user_id'      => $driver1->id,
            'make'         => 'Hyundai',
            'model'        => 'Elantra',
            'year'         => 2020,
            'color'        => 'أسود',
            'plate_number' => '33-1122',
            'seats_count'  => 4,
            'is_active'    => true,
        ]);

        // ─────────────────────────────────────────────────────
        // TRIPS — Various statuses & use cases
        // ─────────────────────────────────────────────────────

        // TRIP 1 — Active, upcoming, has confirmed bookings, has chat messages
        $trip1 = Trip::create([
            'driver_id'       => $driver1->id,
            'vehicle_id'      => $v1->id,
            'from_name'       => 'الزرقاء - دوار الجميل',
            'to_name'         => 'عمان - الدوار السابع',
            'from_lat'        => 32.0731,
            'from_lng'        => 36.0882,
            'to_lat'          => 31.9634,
            'to_lng'          => 35.8717,
            'departure_time'  => now()->addDays(1)->setTime(8, 0),
            'available_seats' => 3,
            'booked_seats'    => 2,
            'price_per_seat'  => 1.50,
            'status'          => 'active',
            'recurrence_type' => 'weekly',
            'recurrence_days' => [0, 1, 2, 3, 4],
            'is_women_only'   => false,
            'notes'           => 'التجمع عند إشارة دوار الجميل الساعة 7:55 بالضبط. لا تأخير.',
        ]);

        TripWaypoint::create([
            'trip_id'     => $trip1->id,
            'name'        => 'جسر البيبسي',
            'description' => 'عند إشارة البنزينة الزرقاء',
            'lat'         => 32.0180,
            'lng'         => 36.0290,
            'order'       => 0,
        ]);

        // TRIP 2 — Active, women-only, fully booked
        $trip2 = Trip::create([
            'driver_id'       => $driver2->id,
            'vehicle_id'      => $v2->id,
            'from_name'       => 'عمان - خلدا',
            'to_name'         => 'عمان - المدينة الطبية',
            'from_lat'        => 31.9783,
            'from_lng'        => 35.8617,
            'to_lat'          => 31.9500,
            'to_lng'          => 35.9200,
            'departure_time'  => now()->addDays(1)->setTime(8, 30),
            'available_seats' => 3,
            'booked_seats'    => 3,
            'price_per_seat'  => 1.00,
            'status'          => 'full',
            'recurrence_type' => 'weekly',
            'recurrence_days' => [0, 1, 2, 3, 4],
            'is_women_only'   => true,
            'notes'           => 'رحلة مخصصة للسيدات العاملات في المدينة الطبية',
        ]);

        // TRIP 3 — Active, tomorrow evening, has pending booking
        $trip3 = Trip::create([
            'driver_id'       => $driver1->id,
            'vehicle_id'      => $v1->id,
            'from_name'       => 'عمان - الدوار السابع',
            'to_name'         => 'الزرقاء - دوار الجميل',
            'from_lat'        => 31.9634,
            'from_lng'        => 35.8717,
            'to_lat'          => 32.0731,
            'to_lng'          => 36.0882,
            'departure_time'  => now()->addDays(1)->setTime(17, 0),
            'available_seats' => 3,
            'booked_seats'    => 1,
            'price_per_seat'  => 1.50,
            'status'          => 'active',
            'recurrence_type' => 'daily',
            'is_women_only'   => false,
            'notes'           => 'رحلة العودة - نفس السعر',
        ]);

        // TRIP 4 — Far future, no bookings
        $trip4 = Trip::create([
            'driver_id'       => $driver2->id,
            'vehicle_id'      => $v2->id,
            'from_name'       => 'عمان - الجامعة الأردنية',
            'to_name'         => 'إربد - مركز المدينة',
            'from_lat'        => 31.9733,
            'from_lng'        => 35.8583,
            'to_lat'          => 32.5561,
            'to_lng'          => 35.8500,
            'departure_time'  => now()->addDays(3)->setTime(9, 0),
            'available_seats' => 4,
            'booked_seats'    => 0,
            'price_per_seat'  => 3.50,
            'status'          => 'active',
            'recurrence_type' => 'none',
            'is_women_only'   => false,
            'notes'           => 'رحلة مباشرة إربد بدون توقفات',
        ]);

        // TRIP 5 — Completed (past), for ratings testing
        $trip5 = Trip::create([
            'driver_id'       => $driver1->id,
            'vehicle_id'      => $v1->id,
            'from_name'       => 'الزرقاء - الرشيد',
            'to_name'         => 'عمان - الجامعة الأردنية',
            'from_lat'        => 32.0850,
            'from_lng'        => 36.0950,
            'to_lat'          => 31.9733,
            'to_lng'          => 35.8583,
            'departure_time'  => now()->subDays(3)->setTime(7, 30),
            'available_seats' => 3,
            'booked_seats'    => 2,
            'price_per_seat'  => 1.75,
            'status'          => 'completed',
            'recurrence_type' => 'none',
            'is_women_only'   => false,
        ]);

        // TRIP 6 — Cancelled
        $trip6 = Trip::create([
            'driver_id'       => $driver1->id,
            'vehicle_id'      => $v3->id,
            'from_name'       => 'الزرقاء - مداب',
            'to_name'         => 'عمان - الرابية',
            'from_lat'        => 32.0600,
            'from_lng'        => 36.1000,
            'to_lat'          => 31.9900,
            'to_lng'          => 35.8800,
            'departure_time'  => now()->subDays(1)->setTime(9, 0),
            'available_seats' => 2,
            'booked_seats'    => 0,
            'price_per_seat'  => 1.25,
            'status'          => 'cancelled',
            'recurrence_type' => 'none',
            'is_women_only'   => false,
        ]);

        // ─────────────────────────────────────────────────────
        // BOOKINGS — All status scenarios
        // ─────────────────────────────────────────────────────

        // USE CASE 1: Confirmed booking (trip1 + passenger1)
        $booking1 = Booking::create([
            'trip_id'        => $trip1->id,
            'passenger_id'   => $passenger1->id,
            'seats_count'    => 1,
            'total_price'    => 1.50,
            'status'         => 'confirmed',
            'payment_method' => 'cash',
            'confirmed_at'   => now()->subHours(2),
        ]);

        // USE CASE 2: Confirmed booking (trip1 + passenger3) - 2nd seat
        $booking2 = Booking::create([
            'trip_id'        => $trip1->id,
            'passenger_id'   => $passenger3->id,
            'seats_count'    => 1,
            'total_price'    => 1.50,
            'status'         => 'confirmed',
            'payment_method' => 'cliq',
            'confirmed_at'   => now()->subHour(),
        ]);

        // USE CASE 3: Pending booking (trip3 + passenger1)
        $booking3 = Booking::create([
            'trip_id'        => $trip3->id,
            'passenger_id'   => $passenger1->id,
            'seats_count'    => 1,
            'total_price'    => 1.50,
            'status'         => 'pending',
            'payment_method' => 'cash',
        ]);

        // USE CASE 4: Women-only trip bookings (trip2 - fully booked)
        foreach ([$passenger2, $driver2] as $i => $p) {
            Booking::create([
                'trip_id'        => $trip2->id,
                'passenger_id'   => $p->id,
                'seats_count'    => 1,
                'total_price'    => 1.00,
                'status'         => 'confirmed',
                'payment_method' => 'cash',
                'confirmed_at'   => now()->subDay(),
            ]);
        }
        // Add a third confirmed booking to fill remaining seat
        Booking::create([
            'trip_id'        => $trip2->id,
            'passenger_id'   => $passenger2->id,
            'seats_count'    => 1,
            'total_price'    => 1.00,
            'status'         => 'confirmed',
            'payment_method' => 'cash',
            'confirmed_at'   => now()->subDay(),
        ]);

        // USE CASE 5: Completed booking (trip5) with ratings
        $booking5 = Booking::create([
            'trip_id'        => $trip5->id,
            'passenger_id'   => $passenger1->id,
            'seats_count'    => 1,
            'total_price'    => 1.75,
            'status'         => 'completed',
            'payment_method' => 'cash',
            'confirmed_at'   => now()->subDays(3)->addHours(1),
        ]);

        $booking6 = Booking::create([
            'trip_id'        => $trip5->id,
            'passenger_id'   => $passenger3->id,
            'seats_count'    => 1,
            'total_price'    => 1.75,
            'status'         => 'completed',
            'payment_method' => 'zaincash',
            'confirmed_at'   => now()->subDays(3)->addHours(1),
        ]);

        // USE CASE 6: Cancelled booking (trip6)
        Booking::create([
            'trip_id'             => $trip6->id,
            'passenger_id'        => $passenger1->id,
            'seats_count'         => 1,
            'total_price'         => 1.25,
            'status'              => 'cancelled',
            'payment_method'      => 'cash',
            'cancelled_at'        => now()->subDays(1),
            'cancellation_reason' => 'السائق ألغى الرحلة',
        ]);

        // ─────────────────────────────────────────────────────
        // RATINGS — After completed trips
        // ─────────────────────────────────────────────────────

        // Passenger rates driver (5 stars)
        Rating::create([
            'booking_id' => $booking5->id,
            'rater_id'   => $passenger1->id,
            'ratee_id'   => $driver1->id,
            'rating'     => 5,
            'comment'    => 'سائق ممتاز! دقيق في المواعيد ومتحضر. أنصح الجميع.',
            'type'       => 'passenger_to_driver',
        ]);

        // Passenger rates driver (4 stars)
        Rating::create([
            'booking_id' => $booking6->id,
            'rater_id'   => $passenger3->id,
            'ratee_id'   => $driver1->id,
            'rating'     => 4,
            'comment'    => 'رحلة جيدة، السيارة نظيفة.',
            'type'       => 'passenger_to_driver',
        ]);

        // Driver rates passenger
        Rating::create([
            'booking_id' => $booking5->id,
            'rater_id'   => $driver1->id,
            'ratee_id'   => $passenger1->id,
            'rating'     => 5,
            'comment'    => 'راكب منضبط وذو أخلاق عالية.',
            'type'       => 'driver_to_passenger',
        ]);

        // ─────────────────────────────────────────────────────
        // CHAT MESSAGES — For trip1 (active trip with participants)
        // ─────────────────────────────────────────────────────

        $chatMessages = [
            ['sender_id' => $driver1->id, 'body' => 'السلام عليكم 👋 سأكون عند دوار الجميل الساعة 7:55 بالضبط'],
            ['sender_id' => $passenger1->id, 'body' => 'تمام أستاذ أحمد، سأكون جاهزاً 🙏'],
            ['sender_id' => $passenger3->id, 'body' => 'أنا كذلك، شكراً جزيلاً'],
            ['sender_id' => $driver1->id, 'body' => 'ممتاز! أراكم غداً إن شاء الله 🚗'],
            ['sender_id' => $passenger1->id, 'body' => 'هل ستمر بجسر البيبسي؟'],
            ['sender_id' => $driver1->id, 'body' => 'نعم، سأمر هناك. وقت التجمع 7:57'],
        ];

        foreach ($chatMessages as $i => $msg) {
            Message::create([
                'trip_id'    => $trip1->id,
                'sender_id'  => $msg['sender_id'],
                'body'       => $msg['body'],
                'created_at' => now()->subMinutes(30 - ($i * 5)),
                'updated_at' => now()->subMinutes(30 - ($i * 5)),
            ]);
        }

        // ─────────────────────────────────────────────────────
        // NOTIFICATIONS — All types
        // ─────────────────────────────────────────────────────

        // Driver gets notified of new booking
        TripNotification::withoutEvents(function () use ($driver1, $trip1, $booking1, $booking2, $passenger1, $passenger3) {
            TripNotification::create([
                'user_id'    => $driver1->id,
                'type'       => 'new_booking',
                'data'       => [
                    'booking_id'     => $booking1->id,
                    'trip_id'        => $trip1->id,
                    'passenger_name' => $passenger1->name,
                    'seats'          => 1,
                ],
                'read_at'    => now()->subHour(),
                'created_at' => now()->subHours(3),
            ]);

            TripNotification::create([
                'user_id'    => $driver1->id,
                'type'       => 'new_booking',
                'data'       => [
                    'booking_id'     => $booking2->id,
                    'trip_id'        => $trip1->id,
                    'passenger_name' => $passenger3->name,
                    'seats'          => 1,
                ],
                'read_at'    => null,
                'created_at' => now()->subHour(),
            ]);

            // Passenger gets booking confirmed
            TripNotification::create([
                'user_id'    => $passenger1->id,
                'type'       => 'booking_confirmed',
                'data'       => [
                    'booking_id'  => $booking1->id,
                    'trip_id'     => $trip1->id,
                    'driver_name' => 'أحمد الزرقاوي',
                ],
                'read_at'    => null,
                'created_at' => now()->subHours(2),
            ]);

            // Passenger gets booking pending notification
            TripNotification::create([
                'user_id'    => $passenger1->id,
                'type'       => 'new_booking',
                'data'       => [
                    'booking_id'     => 3,
                    'trip_id'        => 3,
                    'passenger_name' => 'يوسف مراد',
                    'seats'          => 1,
                ],
                'read_at'    => null,
                'created_at' => now()->subMinutes(10),
            ]);
        });

        // ─────────────────────────────────────────────────────
        // SUMMARY OUTPUT
        // ─────────────────────────────────────────────────────

        if ($this->command) {
            $this->command->newLine();
            $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            $this->command->info('  ✅  وصّلني — تم بذر البيانات بنجاح!');
            $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            $this->command->newLine();
            $this->command->info('📋 حسابات تجريبية:');
            $this->command->table(
                ['الدور', 'البريد', 'كلمة المرور', 'الحالة'],
                [
                    ['🔑 أدمن',              'admin@wasalni.jo',     'password', 'موثّق'],
                    ['🚗 سائق (أحمد)',       'driver@wasalni.jo',   'password', 'موثّق - 4.8★'],
                    ['🚗 سائقة (سارة)',      'sara@wasalni.jo',     'password', 'موثّقة - 5.0★'],
                    ['🧑 راكب (يوسف)',       'passenger@wasalni.jo','password', 'موثّق'],
                    ['👩 راكبة (نور)',        'noor@wasalni.jo',     'password', 'موثّقة'],
                    ['🚗 سائق غ.موثّق',     'khalid@wasalni.jo',   'password', 'قيد المراجعة'],
                ]
            );
            $this->command->newLine();
            $this->command->info('🗺️  الرحلات المُنشأة: ');
            $this->command->table(
                ['#', 'من → إلى', 'الحالة', 'الحجوزات'],
                [
                    [1, 'الزرقاء → عمان', 'active', '2/3 مقعد'],
                    [2, 'خلدا → المدينة الطبية', 'full (نسائية)', '3/3 مقعد'],
                    [3, 'عمان → الزرقاء', 'active', '1/3 مقعد - حجز قيد الانتظار'],
                    [4, 'الجامعة → إربد', 'active', '0/4 مقاعد'],
                    [5, 'الزرقاء → الجامعة', 'completed', '2/3 - مع تقييمات'],
                    [6, 'الزرقاء → الرابية', 'cancelled', 'ملغاة'],
                ]
            );
            $this->command->newLine();
            $this->command->line('  🌐 http://127.0.0.1:8000');
            $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        }
    }
}
