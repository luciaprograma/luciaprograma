<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lead extends Model
{
    use HasUuids;

    protected $fillable = [
        'lang', 'ip', 'status', 'nombre', 'contacto', 'rubro',
        'resumen_cliente', 'ficha', 'user_messages', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'ficha' => 'array',
            'completed_at' => 'datetime',
        ];
    }

    public function messages(): HasMany
    {
        return $this->hasMany(LeadMessage::class)->orderBy('id');
    }

    public function isOpen(): bool
    {
        return $this->status === 'en_conversacion';
    }
}
