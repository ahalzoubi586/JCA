<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class VerificationController extends Controller
{
    public function show()
    {
        $user = Auth::user();
        return Inertia::render('Verification/Upload', [
            'is_verified'   => $user->is_verified,
            'has_document'  => (bool) $user->id_document,
        ]);
    }

    public function upload(Request $request)
    {
        $request->validate([
            'id_document' => 'required|file|mimes:jpg,jpeg,png,pdf|max:5120',
        ]);

        $user = Auth::user();
        $path = $request->file('id_document')->store('id-documents/' . $user->id, 'local');

        $user->update([
            'id_document' => $path,
            'is_verified' => false,
        ]);

        return redirect()->route('dashboard')->with('success', 'تم رفع وثيقة الهوية بنجاح! سيتم مراجعتها خلال 24 ساعة. ✅');
    }
}
