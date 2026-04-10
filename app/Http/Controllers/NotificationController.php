<?php

namespace App\Http\Controllers;

use App\Models\TripNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    public function index(): \Inertia\Response
    {
        $notifications = TripNotification::where('user_id', Auth::id())
            ->latest()
            ->paginate(20);

        return \Inertia\Inertia::render('Notifications/Index', [
            'notifications' => \App\Http\Resources\NotificationResource::collection($notifications)
        ]);
    }

    public function markRead(TripNotification $notification)
    {
        abort_unless($notification->user_id === Auth::id(), 403);
        $notification->update(['read_at' => now()]);
        return back()->with('success', 'تم تحديد التنبيه كمقروء.');
    }

    public function markAllRead()
    {
        TripNotification::where('user_id', Auth::id())
            ->whereNull('read_at')
            ->update(['read_at' => now()]);
        return back()->with('success', 'تم تحديد جميع التنبيهات كمقروءة.');
    }

    public function unreadCount()
    {
        $count = TripNotification::where('user_id', Auth::id())->whereNull('read_at')->count();
        return response()->json(['count' => $count]);
    }
}
