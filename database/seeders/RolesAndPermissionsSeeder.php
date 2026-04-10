<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // create permissions
        $permissions = [
            'create trips',
            'edit trips',
            'delete trips',
            'manage bookings',
            'rate drivers',
            'rate passengers',
            'verify users',
            'manage system',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission);
        }

        // create roles and assign sets of permissions
        $role = Role::findOrCreate('admin');
        $role->givePermissionTo(Permission::all());

        $role = Role::findOrCreate('driver');
        $role->givePermissionTo(['create trips', 'edit trips', 'delete trips', 'rate passengers']);

        $role = Role::findOrCreate('passenger');
        $role->givePermissionTo(['manage bookings', 'rate drivers']);
    }
}
