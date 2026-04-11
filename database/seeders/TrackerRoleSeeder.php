<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class TrackerRoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $role = \Spatie\Permission\Models\Role::firstOrCreate(['name' => 'tracker']);
        
        // Create a test tracker user for Amman
        $user = \App\Models\User::firstOrCreate(
            ['email' => 'tracker_amman@wasalni.com'],
            [
                'name'     => 'مراقب عمان',
                'password' => bcrypt('password'),
                'phone'    => '0790000001',
                'city'     => 'Amman',
                'governorate' => 'Amman',
            ]
        );
        
        $user->assignRole($role);
    }
}
