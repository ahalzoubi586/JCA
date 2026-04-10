<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

/**
 * @group Authentication
 *
 * APIs for managing user authentication and obtaining JWT tokens.
 */
class AuthController extends Controller
{
    /**
     * Register a new user
     *
     * @bodyParam name string required Full name. Example: Ahmad Al-Zoubi
     * @bodyParam email string required Email address. Example: ahmad@example.com
     * @bodyParam password string required Password (min 8). Example: secret123
     * @bodyParam phone string required Jordanian phone. Example: 0791234567
     * @bodyParam gender string required male or female. Example: male
     * @bodyParam role string required driver, passenger, or both. Example: passenger
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'     => 'required|string|max:100',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'phone'    => 'required|string|max:20',
            'gender'   => 'required|in:male,female',
            'role'     => 'required|in:driver,passenger,both',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
            'phone'    => $request->phone,
            'gender'   => $request->gender,
            'role'     => $request->role,
        ]);

        // Assign Spatie role
        $user->assignRole($request->role);

        $token = auth('api')->login($user);

        return $this->respondWithToken($token, 201);
    }

    /**
     * Login and get JWT token
     *
     * @bodyParam email string required User email. Example: driver@wasalni.jo
     * @bodyParam password string required User password. Example: password
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        if (!$token = auth('api')->attempt($credentials)) {
            return response()->json(['error' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة'], 401);
        }

        return $this->respondWithToken($token);
    }

    /**
     * Get authenticated user profile
     */
    public function me()
    {
        return response()->json(new \App\Http\Resources\UserResource(auth('api')->user()));
    }

    /**
     * Logout (invalidate JWT)
     */
    public function logout()
    {
        auth('api')->logout();
        return response()->json(['message' => 'تم تسجيل الخروج بنجاح.']);
    }

    /**
     * Refresh the JWT token
     */
    public function refresh()
    {
        return $this->respondWithToken(auth('api')->refresh());
    }

    protected function respondWithToken(string $token, int $status = 200)
    {
        return response()->json([
            'access_token' => $token,
            'token_type'   => 'bearer',
            'expires_in'   => config('jwt.ttl') * 60,
            'user'         => new \App\Http\Resources\UserResource(auth('api')->user()),
        ], $status);
    }
}
