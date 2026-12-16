import type { Localized } from '../types';

// Day 1 has an interactive exercise in the animated lesson.
export const practice: Record<
  number,
  Localized<{ question: string; answer: string }>
> = {
  2: {
    es: {
      question:
        'Un agente propone 40 pruebas del pago. ¿Cómo elegís las primeras dos?',
      answer:
        'Priorizá un cobro duplicado y un rechazo. Definí qué saldo y qué comprobante esperás en cada caso antes de revisar el código.',
    },
    en: {
      question: 'An agent suggests 40 payment tests. Which two come first?',
      answer:
        'Start with a duplicate charge and a decline. Specify the expected balance and receipt for each before reviewing code.',
    },
  },
  3: {
    es: {
      question:
        'La IA responde «Listo, resolví tu pedido» y el ticket sigue abierto. ¿Qué validación falta?',
      answer:
        'Consultá el estado persistido por ID. Evaluá el tono por separado para que una respuesta amable no oculte una operación fallida.',
    },
    en: {
      question:
        'The AI says “Done” but the ticket is open. What check is missing?',
      answer:
        'Look up the saved status by ID. Score tone independently so a polite answer cannot hide a failed operation.',
    },
  },
  4: {
    es: {
      question:
        'El modelo responde en la terminal pero el primer eval falla. ¿Qué aislás primero?',
      answer:
        'Compará el nombre del modelo en el YAML con la salida de ollama list. Corré un solo caso sin cambiar el prompt.',
    },
    en: {
      question:
        'The model answers in a shell but the first evaluation fails. What do you isolate?',
      answer:
        'Match the model name in YAML against ollama list. Run a single case without editing the prompt.',
    },
  },
  5: {
    es: {
      question:
        '«El envío es gratis para clientes frecuentes». ¿Qué tenés que preguntar antes de generar casos?',
      answer:
        'Pedí cantidad de compras, período y si cuentan devoluciones. Cuando tengas el umbral, probá un valor por debajo, el exacto y uno por encima.',
    },
    en: {
      question: '“Frequent customers get free shipping.” What is missing?',
      answer:
        'Ask for the order count, time window and how returns count. Test just below, at and above the agreed threshold.',
    },
  },
  6: {
    es: {
      question:
        'Los datos sintéticos repiten identificadores. ¿Cómo lo detectás antes de importar?',
      answer:
        'Compará el total de filas con la cantidad de IDs únicos y guardá la semilla para reproducir la colisión.',
    },
    en: {
      question:
        'Synthetic data repeats IDs. How can you catch it before import?',
      answer:
        'Compare the row count with the unique ID count. Keep the seed to reproduce the collision.',
    },
  },
  7: {
    es: {
      question:
        '¿Qué evidencia guardás si un agente devuelve el texto correcto pero recorre pasos innecesarios?',
      answer:
        'Guardá la secuencia de llamadas, el costo y el estado final. El resultado por sí solo no mide el recorrido.',
    },
    en: {
      question:
        'An agent gives the right answer after redundant steps. What do you save?',
      answer:
        'Save the call sequence, cost and final state. The final answer alone cannot measure the path.',
    },
  },
  8: {
    es: {
      question:
        'Dos modelos, cuatro casos y tres repeticiones. ¿Cuántos resultados esperás por prompt?',
      answer:
        'Esperá 24 resultados. Identificá cada uno por modelo, caso y repetición para distinguir fallos de filas ausentes.',
    },
    en: {
      question:
        'Two models, four cases and three repeats. How many results per prompt?',
      answer:
        'Expect 24 results. Track model, case and repeat so missing rows are distinct from failures.',
    },
  },
  9: {
    es: {
      question:
        'Dos agentes ejecutan comandos de prueba distintos. ¿Cómo eliminás la ambigüedad?',
      answer:
        'Definí un único comando en el proyecto, documentalo junto a las reglas y verificá ambos registros de ejecución.',
    },
    en: {
      question:
        'Two agents use different test commands. How do you remove ambiguity?',
      answer:
        'Define one command in the project, document it with the rules and compare both run logs.',
    },
  },
  10: {
    es: {
      question:
        'El agente encuentra dos botones «Guardar». ¿Qué detalle falta en el plan?',
      answer:
        'Identificá el formulario o diálogo activo y su nombre accesible. Acotá la búsqueda a ese contenedor antes de elegir el botón.',
    },
    en: {
      question:
        'The agent finds two Save buttons. What is missing from the plan?',
      answer:
        'Identify the active form or dialog by accessible name. Scope the locator to that container before selecting the button.',
    },
  },
  11: {
    es: {
      question:
        'El agente propone quitar una aserción para que pase el test. ¿Cómo evaluás ese cambio?',
      answer:
        'Restaurá la condición original y reproducí el defecto en una copia local. El test corregido tiene que seguir detectándolo.',
    },
    en: {
      question:
        'The agent removes an assertion to pass a test. How do you review the change?',
      answer:
        'Restore the original condition and reproduce the defect locally. The revised test must still catch it.',
    },
  },
  12: {
    es: {
      question:
        'Hay 12 fallos tras un cambio de login. ¿Cómo comprobás si comparten causa?',
      answer:
        'Agrupá por el primer paso fallido y su mensaje. Repetí un representante de cada grupo con una cuenta de prueba limpia.',
    },
    en: {
      question: 'Twelve tests fail after a login change. Is there one cause?',
      answer:
        'Group by first failed step and message. Rerun one representative per group with a fresh test account.',
    },
  },
  13: {
    es: {
      question:
        'El test de una función nueva pasa al primer intento. ¿Qué te falta demostrar?',
      answer:
        'Ejecutalo antes de implementar el cambio y verificá que falle por el resultado esperado, sin errores de importación ni de entorno.',
    },
    en: {
      question:
        'A new feature test passes immediately. What evidence is missing?',
      answer:
        'Run it before implementation and verify it fails on the expected result, with no setup or import errors.',
    },
  },
  14: {
    es: {
      question: '¿Tu suite detecta si un límite inclusivo se vuelve exclusivo?',
      answer:
        'Cambiá localmente ≥ por > y corré la suite. Si sigue verde, agregá el valor exacto del límite y deshacé la mutación.',
    },
    en: {
      question:
        'Would your suite catch an inclusive boundary becoming exclusive?',
      answer:
        'Locally change ≥ to > and run the suite. If it stays green, add the exact boundary case and revert the mutation.',
    },
  },
  15: {
    es: {
      question:
        'Cambiaste el modelo y la temperatura a la vez. ¿Qué explica la mejora?',
      answer:
        'Repetí la comparación con la misma temperatura, datos y prompt. Variá un factor por vez y guardá la configuración.',
    },
    en: {
      question:
        'You changed model and temperature together. Which change helped?',
      answer:
        'Repeat with the same temperature, data and prompt. Vary one factor at a time and record the settings.',
    },
  },
  16: {
    es: {
      question:
        'Un juez automático aprueba 9 de 10 casos y una persona también. ¿Coinciden?',
      answer:
        'Compará los IDs rechazados. Si difieren, hay dos desacuerdos pese a que el porcentaje global coincide.',
    },
    en: {
      question: 'A judge and a human each pass 9 of 10 cases. Do they agree?',
      answer:
        'Compare the rejected IDs. If different, there are two disagreements despite matching pass rates.',
    },
  },
  17: {
    es: {
      question:
        '¿Qué pasa si un ticket y su traducción quedan en conjuntos distintos?',
      answer:
        'Podés sobreestimar la calidad. Agrupá variantes por ticket original antes de separar entrenamiento y evaluación.',
    },
    en: {
      question:
        'What if a ticket and its translation end up in different splits?',
      answer:
        'Scores may be inflated. Group variants by source ticket before splitting training and evaluation.',
    },
  },
  18: {
    es: {
      question: 'Un caso pasó cuatro de cinco veces. ¿Lo darías por resuelto?',
      answer:
        'Registrá el 80 % y la salida fallida. Contrastá el riesgo del error con el umbral acordado antes de repetir la medición.',
    },
    en: {
      question: 'One case passed four out of five times. Is it resolved?',
      answer:
        'Log 80% and the failed output. Compare the impact with the agreed threshold before repeating.',
    },
  },
  19: {
    es: {
      question:
        'El filtro reduce el costo a la mitad. ¿Qué medís antes de aprobarlo?',
      answer:
        'Medí qué proporción de casos conserva la respuesta correcta entre los candidatos. Si queda afuera, el modelo no puede elegirla.',
    },
    en: {
      question: 'Filtering halves cost. What else do you measure?',
      answer:
        'Measure how often the correct answer survives in the candidate set. A model cannot select a missing option.',
    },
  },
  20: {
    es: {
      question:
        'Dos prompts tienen el mismo promedio. ¿Cómo elegís entre ellos?',
      answer:
        'Compará por ID qué casos mejoraron y cuáles empeoraron. Revisá primero las regresiones críticas.',
    },
    en: {
      question: 'Two prompts have the same average. How do you choose?',
      answer:
        'Compare wins and losses by case ID. Review critical regressions first.',
    },
  },
  21: {
    es: {
      question:
        'La respuesta cita el documento equivocado. ¿Dónde empieza el diagnóstico?',
      answer:
        'Inspeccioná los documentos recuperados. Si falta la fuente, revisá la búsqueda. Si está, contrastá cada afirmación con su cita.',
    },
    en: {
      question: 'The answer cites the wrong document. Where do you start?',
      answer:
        'Check the retrieved documents. If the source is missing, review retrieval. Otherwise compare each claim to its citation.',
    },
  },
  22: {
    es: {
      question: '¿Qué anotarías antes de habilitar un asistente de atención?',
      answer:
        'Registrá qué datos necesita, quién los administra y qué acciones requieren aprobación humana. Revisá esos límites con el equipo.',
    },
    en: {
      question: 'What should you record before enabling a support assistant?',
      answer:
        'List the data it needs, who owns it and which actions require human approval. Review these limits with the team.',
    },
  },
  23: {
    es: {
      question:
        '¿Qué necesita un hallazgo para entrar en el registro de calidad?',
      answer:
        'Incluí el entorno autorizado, el comportamiento esperado y observado, el impacto y una persona responsable. Quitá los datos sensibles.',
    },
    en: {
      question: 'What belongs in a quality finding?',
      answer:
        'Include the authorized environment, expected and observed behavior, impact and owner. Remove sensitive data.',
    },
  },
  24: {
    es: {
      question:
        'Un asistente redacta un correo. ¿Qué evidencia deja claro que siguió siendo un borrador?',
      answer:
        'Verificá el estado de borrador y que no exista un envío en el buzón de pruebas. Guardá solo el identificador y la hora.',
    },
    en: {
      question: 'An assistant drafts an email. What proves it stayed a draft?',
      answer:
        'Check the draft state and absence of a sent item in the test mailbox. Keep only the ID and timestamp.',
    },
  },
  25: {
    es: {
      question:
        'Una respuesta empieza en un segundo y termina a los diez. ¿Qué tiempo informás?',
      answer:
        'Informá ambos. El primer token tardó un segundo y la respuesta completa, diez. Separá la espera inicial del tiempo de generación.',
    },
    en: {
      question:
        'An answer starts in one second and ends at ten. Which time do you report?',
      answer:
        'Report both. Time to first token was one second and total latency was ten seconds. Keep initial wait separate from generation.',
    },
  },
  26: {
    es: {
      question:
        'El promedio cumple el objetivo, pero el percentil 95 lo supera. ¿Pasa la prueba?',
      answer:
        'Si el criterio acordado era el percentil 95, falla. Adjuntá el volumen de muestras y la distribución de latencias.',
    },
    en: {
      question:
        'The average meets the target but p95 exceeds it. Did the run pass?',
      answer:
        'If the agreed target was p95, it failed. Attach sample count and latency distribution.',
    },
  },
  27: {
    es: {
      question:
        'Un resumen atribuye la demora a la base de datos. ¿Qué pedirías para confirmarlo?',
      answer:
        'Buscá trazas del período con tiempos por componente. Si solo tenés la latencia total, dejá la causa como hipótesis.',
    },
    en: {
      question: 'A summary blames the database. How do you verify it?',
      answer:
        'Look for traces with component timings in that window. With only end-to-end latency, keep the cause as a hypothesis.',
    },
  },
  28: {
    es: {
      question:
        'El job de evaluación falla y el botón de merge sigue habilitado. ¿Qué revisarías?',
      answer:
        'Verificá la rama de destino y el nombre exacto del control obligatorio. Comprobá también un PR que solo cambie documentación.',
    },
    en: {
      question:
        'The evaluation job fails but merge is still enabled. What do you check?',
      answer:
        'Check the target branch and exact required status name. Also verify a documentation-only pull request.',
    },
  },
  29: {
    es: {
      question: 'La segunda ejecución tarda mucho menos. ¿Mejoró el modelo?',
      answer:
        'Separá descarga, arranque e inferencia. Compará tiempos en frío y en caliente con la misma versión y los mismos datos.',
    },
    en: {
      question: 'The second run is much faster. Was the model improved?',
      answer:
        'Separate download, startup and inference. Compare cold and warm times with the same version and inputs.',
    },
  },
  30: {
    es: {
      question:
        'La latencia subió después de publicar dos cambios. ¿Cómo aislás el origen?',
      answer:
        'Segmentá las trazas por versión de prompt y modelo. Compará ventanas de tráfico similar antes de atribuir la causa.',
    },
    en: {
      question:
        'Latency rose after two releases. How do you isolate the source?',
      answer:
        'Group traces by prompt and model versions. Compare similar traffic windows before assigning a cause.',
    },
  },
  31: {
    es: {
      question: '¿Cómo demostrás que el pipeline detiene una regresión real?',
      answer:
        'Usá un caso conocido en una rama de prueba. Registrá el fallo, el bloqueo y la ejecución posterior a la corrección con el mismo conjunto.',
    },
    en: {
      question: 'How do you prove the pipeline stops a regression?',
      answer:
        'Use a known case in a test branch. Record the failure, blocked merge and rerun after the fix with the same dataset.',
    },
  },
};
