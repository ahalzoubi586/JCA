<?php
try {
    $pdo = new PDO('pgsql:host=127.0.0.1;port=5432;dbname=jca', 'postgres', 'password');
    $pdo->exec('CREATE EXTENSION IF NOT EXISTS cube;');
    $pdo->exec('CREATE EXTENSION IF NOT EXISTS earthdistance;');
    echo "Extensions enabled.\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
