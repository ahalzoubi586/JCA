<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class WalletController extends Controller
{
    public function index(): Response
    {
        $user = Auth::user();

        // Ensure wallet exists
        $wallet = $user->wallet()->firstOrCreate(['balance' => 0]);
        
        $transactions = $wallet->transactions()
            ->with('reference') // Preload the booking or trip relation if any
            ->latest()
            ->paginate(15);

        return Inertia::render('Wallet/Index', [
            'wallet'       => $wallet,
            'transactions' => $transactions,
        ]);
    }
}
