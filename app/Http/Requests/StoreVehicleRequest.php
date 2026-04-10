<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;

class StoreVehicleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return Auth::check() && in_array(Auth::user()->role, ['driver', 'both']);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'make'         => 'required|string|max:50',
            'model_name'   => 'required|string|max:50',
            'year'         => 'required|integer|between:1990,' . (date('Y') + 1),
            'color'        => 'required|string|max:30',
            'plate_number' => 'required|string|max:20|unique:vehicles,plate_number',
            'seats_count'  => 'required|integer|between:2,8',
            'image'        => 'nullable|image|max:2048',
        ];
    }
}
