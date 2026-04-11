<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$users = \App\Models\User::all();
foreach ($users as $user) {
    if (!$user->role) continue;

    $roles = $user->role === 'both' ? ['driver', 'passenger'] : [$user->role];
    
    foreach ($roles as $roleName) {
        if (!$user->hasRole($roleName)) {
            try {
                $user->assignRole($roleName);
                echo "Assigned '{$roleName}' to '{$user->email}'\n";
            } catch (\Exception $e) {
                echo "Error assigning '{$roleName}' to '{$user->email}': " . $e->getMessage() . "\n";
            }
        }
    }
}
