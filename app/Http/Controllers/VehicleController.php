<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreVehicleRequest;
use App\Http\Requests\UpdateVehicleRequest;
use App\Models\Vehicle;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class VehicleController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Vehicles/Index', [
            'vehicles' => Vehicle::where('user_id', Auth::id())->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Vehicles/Create');
    }

    public function store(StoreVehicleRequest $request)
    {
        $data = $request->validated();
        if (isset($data['model_name'])) {
            $data['model'] = $data['model_name'];
            unset($data['model_name']);
        }
        
        if ($request->hasFile('image')) {
            $data['image'] = \App\Enums\ImageFolder::Vehicles->store($request->file('image'));
        }
        
        $data['user_id'] = Auth::id();

        Vehicle::create($data);

        return redirect()->route('vehicles.index')->with('success', 'تم إضافة سيارتك بنجاح! 🚗');
    }

    public function edit(Vehicle $vehicle): Response
    {
        $this->authorize('update', $vehicle);

        return Inertia::render('Vehicles/Edit', [
            'vehicle' => $vehicle
        ]);
    }

    public function update(UpdateVehicleRequest $request, Vehicle $vehicle)
    {
        $data = $request->validated();
        if (isset($data['model_name'])) {
            $data['model'] = $data['model_name'];
            unset($data['model_name']);
        }

        if ($request->hasFile('image')) {
            if ($vehicle->image) {
                \App\Enums\ImageFolder::Vehicles->delete($vehicle->image);
            }
            $data['image'] = \App\Enums\ImageFolder::Vehicles->store($request->file('image'));
        }

        $vehicle->update($data);

        return redirect()->route('vehicles.index')->with('success', 'تم تحديث بيانات السيارة. ✅');
    }

    public function destroy(Vehicle $vehicle)
    {
        $this->authorize('delete', $vehicle);

        if ($vehicle->image) Storage::disk('public')->delete($vehicle->image);
        
        $vehicle->delete();

        return redirect()->route('vehicles.index')->with('success', 'تم حذف السيارة من ملفك.');
    }
}
