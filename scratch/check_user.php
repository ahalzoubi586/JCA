<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = \App\Models\User::where('email', 'khalid@wasalni.jo')->first();
if ($user) {
    echo "ID: " . $user->id . "\n";
    echo "Name: " . $user->name . "\n";
    echo "Role Column: " . ($user->role ?? 'NULL') . "\n";
    echo "Spatie Roles: " . $user->getRoleNames()->implode(', ') . "\n";
    echo "Is Verified: " . ($user->is_verified ? 'YES' : 'NO') . "\n";
} else {
    echo "User not found\n";
}
