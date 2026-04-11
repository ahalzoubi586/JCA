<?php

namespace App\Http\Controllers;

use App\Models\Trip;
use App\Models\User;
use App\Models\Booking;
use App\Http\Resources\UserResource;
use App\Http\Resources\TripResource;
use Illuminate\Contracts\Auth\Access\Gate;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;

class AdminController extends Controller implements HasMiddleware
{
    /**
     * Laravel 11-compatible middleware: only admin role can access
     */
    public static function middleware(): array
    {
        return [
            new Middleware(function ($request, $next) {
                if (!$request->user()?->hasRole('admin')) {
                    abort(403, 'غير مصرح لك بالوصول إلى لوحة الإدارة.');
                }
                return $next($request);
            }),
        ];
    }

    public function index()
    {
        $stats = [
            'total_users'           => User::count(),
            'total_trips'           => Trip::withTrashed()->count(),
            'active_trips'          => Trip::where('status', 'active')->count(),
            'total_bookings'        => Booking::count(),
            'pending_verifications' => User::whereNotNull('id_document')->where('is_verified', false)->count(),
            'total_revenue'         => Booking::where('status', 'confirmed')->sum('total_price'),
        ];

        // Chart Data: Signups last 7 days
        $signupChart = User::selectRaw('DATE(created_at) as date, count(*) as count')
            ->where('created_at', '>=', now()->subDays(7))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // Chart Data: Bookings values last 7 days
        $revenueChart = Booking::selectRaw('DATE(created_at) as date, sum(total_price) as total')
            ->where('status', 'confirmed')
            ->where('created_at', '>=', now()->subDays(7))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $recentUsers = UserResource::collection(User::latest()->take(10)->get());

        return Inertia::render('Admin/Index', compact('stats', 'recentUsers', 'signupChart', 'revenueChart'));
    }

    public function users(Request $request)
    {
        $query = User::query()
            ->when($request->search, fn($q) => $q
                ->where('name', 'like', "%{$request->search}%")
                ->orWhere('email', 'like', "%{$request->search}%")
            )
            ->when($request->role, fn($q) => $q->where('role', $request->role))
            ->when($request->filled('verified'), fn($q) => $q->where('is_verified', $request->boolean('verified')))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        $users = UserResource::collection($query);

        return Inertia::render('Admin/Users', [
            'users'   => $users,
            'filters' => $request->only(['search', 'role', 'verified']),
        ]);
    }

    public function verifyUser(User $user)
    {
        $user->update(['is_verified' => true]);
        return back()->with('success', "✅ تم توثيق حساب {$user->name} بنجاح!");
    }

    public function trips(Request $request)
    {
        $trips = Trip::with(['driver', 'vehicle'])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->withTrashed()
            ->orderByDesc('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Trips', [
            'trips'   => TripResource::collection($trips),
            'filters' => $request->only(['status']),
        ]);
    }

    public function wallets(Request $request)
    {
        $users = User::whereHas('wallet')
            ->with(['wallet'])
            ->when($request->search, fn($q) => $q
                ->where('name', 'like', "%{$request->search}%")
            )
            ->when($request->debt_only, fn($q) => $q
                ->whereHas('wallet', fn($w) => $w->where('balance', '<', 0))
            )
            ->orderByDesc(
                // Order by most in-debt users first (balance ASC)
                \App\Models\Wallet::select('balance')
                    ->whereColumn('user_id', 'users.id')
                    ->limit(1)
            )
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Wallets', [
            'users'   => $users, // Passing standard Pagination with Wallet eager-loaded
            'filters' => $request->only(['search', 'debt_only']),
        ]);
    }

    public function walletDeposit(Request $request, User $user)
    {
        $request->validate([
            'amount' => 'required|numeric|min:0.1',
        ]);

        $wallet = $user->wallet()->firstOrCreate(['balance' => 0]);
        $wallet->credit($request->amount, 'تسديد مستحقات وتصفية حساب (أدمن)', auth()->user());

        return back()->with('success', "تم إيداع {$request->amount} JOD لحساب {$user->name} وتصفيره بنجاح.");
    }
}
