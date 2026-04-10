<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateVehicleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $vehicle = $this->route('vehicle');
        return $this->user()->id === $vehicle->user_id;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'color'       => 'required|string|max:30',
            'seats_count' => 'required|integer|between:2,8',
            'image'       => 'nullable|image|max:2048',
            'is_active'   => 'boolean',
        ];
    }
}
