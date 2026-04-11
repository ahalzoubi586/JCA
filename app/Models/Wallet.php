<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Wallet extends Model
{
    protected $fillable = ['user_id', 'balance'];

    protected $casts = [
        'balance' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class)->latest();
    }

    /**
     * Credit funds to the wallet safely.
     */
    public function credit(float $amount, string $description = null, $reference = null): Transaction
    {
        return DB::transaction(function () use ($amount, $description, $reference) {
            $this->increment('balance', $amount);
            
            return $this->transactions()->create([
                'type'           => 'credit',
                'amount'         => $amount,
                'balance_after'  => $this->balance,
                'description'    => $description,
                'reference_type' => $reference ? get_class($reference) : null,
                'reference_id'   => $reference ? $reference->id : null,
            ]);
        });
    }

    /**
     * Debit funds from the wallet safely.
     */
    public function debit(float $amount, string $description = null, $reference = null): Transaction
    {
        return DB::transaction(function () use ($amount, $description, $reference) {
            $this->decrement('balance', $amount);
            
            return $this->transactions()->create([
                'type'           => 'debit',
                'amount'         => $amount,
                'balance_after'  => $this->balance,
                'description'    => $description,
                'reference_type' => $reference ? get_class($reference) : null,
                'reference_id'   => $reference ? $reference->id : null,
            ]);
        });
    }
}
