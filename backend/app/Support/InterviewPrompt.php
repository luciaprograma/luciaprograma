<?php

namespace App\Support;

/**
 * Pasos del formulario de pedido del portfolio y sus opciones.
 * Las etiquetas en español son las que se ven en el mail.
 * Las claves tienen que coincidir con las de chat.js.
 */
class InterviewPrompt
{
    public const LANGS = ['es', 'en', 'pt'];

    public const STEPS = [
        'actividades' => [
            'pregunta' => '¿Qué hacés en tu negocio en el día a día?',
            'opciones' => [
                'consultas' => 'Atender consultas de clientes',
                'turnos' => 'Dar turnos o reservas',
                'presupuestos' => 'Armar presupuestos',
                'pedidos' => 'Tomar pedidos',
                'venta_local' => 'Vender en el local',
                'venta_online' => 'Vender por redes o por internet',
                'cobros' => 'Cobrar y seguir pagos',
                'facturar' => 'Facturar',
                'stock' => 'Controlar stock o mercadería',
                'carga_productos' => 'Cargar productos o precios',
                'proveedores' => 'Comprarles a proveedores',
                'envios' => 'Hacer envíos o entregas',
                'fichas' => 'Llevar fichas o historiales de clientes',
                'equipo' => 'Coordinar a mi equipo',
            ],
        ],
        'dificultades' => [
            'pregunta' => '¿Qué te complica hoy?',
            'opciones' => [
                'carga_manual' => 'Cargo datos a mano y me lleva mucho tiempo',
                'info_repartida' => 'La información está repartida en muchos lugares',
                'consultas_repetidas' => 'Respondo las mismas consultas una y otra vez',
                'se_escapan' => 'Se me escapan turnos, pedidos o pagos',
                'stock_no_coincide' => 'El stock no coincide con lo que tengo',
                'numeros' => 'No tengo claros mis números',
                'apps_sueltas' => 'Uso muchas aplicaciones que no se conectan entre sí',
                'comisiones' => 'Pago comisiones o planes que no paran de subir',
                'visibilidad' => 'Mis clientes no me encuentran en internet',
            ],
        ],
        'herramientas' => [
            'pregunta' => '¿Con qué trabajás hoy?',
            'opciones' => [
                'papel' => 'Papel o cuaderno',
                'excel' => 'Excel o planillas',
                'whatsapp' => 'WhatsApp',
                'redes' => 'Instagram u otras redes',
                'mail' => 'Mail',
                'plataforma' => 'Tiendanube, Mercado Libre u otra plataforma',
                'mercadopago' => 'Mercado Pago',
                'arca' => 'Facturador de ARCA',
                'programa' => 'Un programa o sistema propio',
            ],
        ],
        'equipo' => [
            'pregunta' => '¿Quiénes trabajan en el negocio?',
            'opciones' => [
                'solo_yo' => 'Solo yo',
                'socios' => 'Socios o familia',
                'empleados' => 'Empleados',
                'clientes_entran' => 'Mis clientes también tendrían que poder entrar (para pedir, reservar o comprar)',
            ],
        ],
        'objetivos' => [
            'pregunta' => '¿Qué te gustaría lograr?',
            'opciones' => [
                'ahorrar_tiempo' => 'Ahorrar tiempo en tareas que repito todos los días',
                'todo_junto' => 'Tener todo en un solo lugar',
                'autogestion' => 'Que mis clientes puedan reservar, pedir o comprar solos',
                'tienda_propia' => 'Vender por internet con mi propia tienda',
                'presencia' => 'Mostrar mi negocio en internet',
                'facturar_cobrar' => 'Facturar y cobrar sin hacerlo a mano',
                'avisos' => 'Que mis clientes reciban avisos automáticos',
                'numeros' => 'Ver mis números claros',
                'independencia' => 'Dejar de depender de una plataforma',
            ],
        ],
    ];

    /** Opciones que no pueden ir juntas en el mismo paso: elegir una desmarca las otras. */
    public const EXCLUSIVE = [
        'equipo' => ['solo_yo' => ['socios', 'empleados']],
    ];

    /** Respuestas de un pedido con las etiquetas en español, en el orden de los pasos. */
    public static function readable(?array $ficha): array
    {
        $respuestas = $ficha['respuestas'] ?? [];
        $out = [];

        foreach (self::STEPS as $key => $step) {
            if (! isset($respuestas[$key])) {
                continue;
            }

            // En el orden en que aparecen en el formulario, no en el orden en que se marcaron.
            $elegidas = $respuestas[$key]['opciones'] ?? [];
            $items = array_values(array_intersect_key($step['opciones'], array_flip($elegidas)));
            if (($respuestas[$key]['otro'] ?? '') !== '') {
                $items[] = 'Otro: '.$respuestas[$key]['otro'];
            }

            $out[] = ['pregunta' => $step['pregunta'], 'items' => $items];
        }

        return $out;
    }
}
