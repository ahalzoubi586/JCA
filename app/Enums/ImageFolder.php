<?php

namespace App\Enums;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

enum ImageFolder: string
{
    case Avatars = 'users/avatars';
    case Vehicles = 'vehicles/images';
    case IdDocuments = 'users/id-documents';
    case Payments = 'payments/receipts';

    /**
     * Get the path directly.
     */
    public function path(): string
    {
        return $this->value;
    }

    /**
     * Upload an file to this specific folder securely.
     * 
     * @param UploadedFile $file The file to upload
     * @param string|null $disk Storage disk (defaults to public, except for ID documents which should be local)
     * @return string The stored file path
     */
    public function store(UploadedFile $file, string $disk = null): string
    {
        $resolvedDisk = $disk ?? ($this === self::IdDocuments ? 'local' : 'public');
        return $file->store($this->value, $resolvedDisk);
    }

    /**
     * Get the full URL for a given path within this folder.
     */
    public function url(?string $path): ?string
    {
        if (!$path) return null;

        $disk = $this === self::IdDocuments ? 'local' : 'public';
        return Storage::disk($disk)->url($path);
    }
    
    /**
     * Delete a file from this folder.
     */
    public function delete(string $path): bool
    {
        $disk = $this === self::IdDocuments ? 'local' : 'public';
        if (Storage::disk($disk)->exists($path)) {
            return Storage::disk($disk)->delete($path);
        }
        return false;
    }
}
