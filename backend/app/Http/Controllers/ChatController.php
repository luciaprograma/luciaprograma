<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Services\LeadNotifier;
use App\Support\InterviewPrompt;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\Rule;

use function Illuminate\Support\defer;

/**
 * Formulario de pedido del portfolio, sin IA.
 * Paso "intro": el texto libre del saludo crea el pedido.
 * Pasos de opciones: se guardan a medida que la persona avanza.
 * Paso "contacto": cierra el pedido y avisa a Lucía por mail.
 */
class ChatController extends Controller
{
    public function __construct(private LeadNotifier $notifier) {}

    public function __invoke(Request $request): JsonResponse
    {
        $step = (string) $request->input('step');
        $lang = in_array($request->input('lang'), InterviewPrompt::LANGS, true) ? $request->input('lang') : 'es';

        if ($step === 'intro') {
            $data = $request->validate(['text' => ['required', 'string', 'max:2000']]);

            $key = 'chat-new:'.$request->ip();
            if (RateLimiter::tooManyAttempts($key, (int) config('services.chat.new_chats_per_hour'))) {
                return response()->json(['error' => 'busy'], 429);
            }
            RateLimiter::hit($key, 3600);

            $lead = Lead::create([
                'lang' => $lang,
                'ip' => $request->ip(),
                'resumen_cliente' => trim($data['text']),
                'ficha' => ['respuestas' => []],
            ]);
            $lead->messages()->create(['role' => 'user', 'content' => trim($data['text'])]);

            return response()->json(['lead_id' => $lead->id, 'done' => false]);
        }

        $request->validate(['lead_id' => ['required', 'uuid']]);
        $lead = Lead::find($request->input('lead_id'));

        if (! $lead || ! $lead->isOpen()) {
            return response()->json(['error' => 'closed'], 409);
        }

        if ($step === 'contacto') {
            $data = $request->validate([
                'nombre' => ['required', 'string', 'max:120'],
                'contacto' => ['required', 'string', 'max:160', function ($attr, $value, $fail) {
                    if (! self::validContact($value)) {
                        $fail('contacto');
                    }
                }],
            ]);

            $lead->update([
                'nombre' => trim($data['nombre']),
                'contacto' => trim($data['contacto']),
                'lang' => $lang,
                'status' => 'completo',
                'completed_at' => now(),
            ]);

            $leadId = $lead->id;
            defer(fn () => $this->notifier->notify(Lead::findOrFail($leadId)));

            return response()->json(['lead_id' => $lead->id, 'done' => true]);
        }

        $options = InterviewPrompt::STEPS[$step]['opciones'] ?? null;
        if ($options === null) {
            return response()->json(['error' => 'step'], 422);
        }

        $data = $request->validate([
            'opciones' => ['nullable', 'array'],
            'opciones.*' => ['string', Rule::in(array_keys($options))],
            'otro' => ['nullable', 'string', 'max:500'],
        ]);

        $opciones = array_values(array_unique($data['opciones'] ?? []));
        foreach (InterviewPrompt::EXCLUSIVE[$step] ?? [] as $key => $excluded) {
            if (in_array($key, $opciones, true) && array_intersect($excluded, $opciones) !== []) {
                return response()->json(['error' => 'exclusive'], 422);
            }
        }
        $otro = trim((string) ($data['otro'] ?? ''));

        if ($opciones === [] && $otro === '') {
            return response()->json(['error' => 'empty'], 422);
        }

        $ficha = $lead->ficha ?? [];
        $ficha['respuestas'][$step] = ['opciones' => $opciones, 'otro' => $otro];
        $lead->update(['ficha' => $ficha]);

        return response()->json(['lead_id' => $lead->id, 'done' => false]);
    }

    /** Un email con formato válido, o un teléfono con al menos 8 dígitos. */
    public static function validContact(string $value): bool
    {
        $value = trim($value);
        if (str_contains($value, '@')) {
            return filter_var($value, FILTER_VALIDATE_EMAIL) !== false;
        }

        return strlen(preg_replace('/\D/', '', $value)) >= 8;
    }
}
