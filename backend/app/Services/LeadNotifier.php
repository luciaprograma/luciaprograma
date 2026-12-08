<?php

namespace App\Services;

use App\Models\Lead;
use App\Support\InterviewPrompt;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class LeadNotifier
{
    /** Avisa por email que entró un pedido. Si falla, el pedido igual queda guardado. */
    public function notify(Lead $lead): void
    {
        $to = config('services.leads.notify_email');

        if (blank($to)) {
            Log::info('Nuevo pedido (sin email configurado)', ['lead' => $lead->id]);

            return;
        }

        try {
            Mail::raw($this->body($lead), function ($message) use ($to, $lead) {
                $message->to($to)->subject('Nuevo pedido: '.($lead->nombre ?: 'sin nombre'));
            });
        } catch (Throwable $e) {
            Log::error('No se pudo enviar el aviso del pedido', ['lead' => $lead->id, 'error' => $e->getMessage()]);
        }
    }

    private function body(Lead $lead): string
    {
        $bloques = collect(InterviewPrompt::readable($lead->ficha))
            ->map(fn ($r) => $r['pregunta']."\n".collect($r['items'])->map(fn ($i) => "  - {$i}")->implode("\n"))
            ->implode("\n\n");

        return <<<TXT
        NUEVO PEDIDO DESDE EL PORTFOLIO

        Nombre:    {$lead->nombre}
        Contacto:  {$lead->contacto}
        Idioma:    {$lead->lang}

        LO QUE ESCRIBIÓ
        {$lead->resumen_cliente}

        {$bloques}

        ID del pedido: {$lead->id}
        TXT;
    }

    private function get(array $data, string $key): string
    {
        return (string) ($data[$key] ?? '-');
    }
}
