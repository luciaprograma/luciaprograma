<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Mensajes por minuto por IP al endpoint del chat.
        RateLimiter::for('chat', function (Request $request) {
            return Limit::perMinute((int) config('services.chat.messages_per_minute'))->by($request->ip());
        });
    }
}
