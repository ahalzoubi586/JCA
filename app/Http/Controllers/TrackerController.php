<?php

namespace App\Http\Controllers;

use App\Models\Trip;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TrackerController extends Controller
{
    public function index()
    {
        $tracker = Auth::user();
        $governorate = $tracker->governorate;

        $trips = Trip::where(function($q) use ($governorate) {
            $q->where('from_governorate', $governorate)
              ->orWhere('to_governorate', $governorate);
        })
        ->with(['driver', 'vehicle'])
        ->latest()
        ->paginate(15);

        return Inertia::render('Tracker/Dashboard', [
            'trips' => $trips,
            'governorate' => $governorate,
        ]);
    }

    public function searchUser(Request $request)
    {
        $request->validate(['query' => 'required|string']);
        
        $users = User::where('phone', 'like', "%{$request->get('query')}%")
            ->orWhere('email', 'like', "%{$request->get('query')}%")
            ->orWhere('name', 'like', "%{$request->get('query')}%")
            ->with('wallet')
            ->limit(10)
            ->get();

        return response()->json($users);
    }

    public function recharge(User $user, Request $request)
    {
        $request->validate([
            'amount' => 'required|numeric|min:1|max:500',
            'notes' => 'nullable|string|max:200'
        ]);

        $tracker = Auth::user();

        $user->wallet->credit(
            $request->amount,
            "شحن من نقطة بيع ({$tracker->governorate}) - {$request->notes}",
            $tracker
        );

        return back()->with('success', "✅ تم شحن {$request->amount} د.أ لحساب {$user->name} بنجاح.");
    }
}
