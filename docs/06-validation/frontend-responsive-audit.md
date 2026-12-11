# Informe de pruebas del frontend de FocusStrike

- **Fecha** 11 de diciembre de 2026
- **Versión confirmada** commit 8191b92 en docs/sync-mockups-with-frontend
- **Entorno** compilación de producción de Vite, servidor local y Chrome 159.0.8154.58 headless con emulación móvil.
- **Resultado** cuatro defectos confirmados en la versión guardada y una regresión que aparece únicamente con el cambio local de Agenda.

## Cobertura y resultados

| Comprobación | Resultado |
|---|---|
| Compilación de producción | Pasó en el commit guardado y en el árbol de trabajo. |
| Matriz de resoluciones y temas | 32 rutas de Vite, dos demostraciones HTML aisladas y 1.420 combinaciones de pantalla, estado, resolución y tema. El conteo incluye las comprobaciones válidas del diálogo de cambio de rol con una cuenta apta. |
| Reflujo horizontal de página | La matriz no mostró desbordamiento horizontal global. El calendario anual de Perfil mantuvo su desplazamiento interno. |
| Foco y controles en pantallas de poca altura | 40 verificaciones adicionales en ocho pantallas. Se reprodujo oclusión bajo la barra inferior. También se confirmó con una pulsación real de Tab en Preferencias y Administración. |
| Recorridos funcionales | Pasaron 27 de 31 comprobaciones tras repetir las pruebas de envío de Login con teclado y de caída del servidor. Las cuatro fallidas fueron dos repeticiones del error de Agenda local y dos del enlace incorrecto de Administración. |
| Formato | El comando `npm --prefix frontend run format:check` encontró que el ejecutable `prettier` faltaba en las dependencias instaladas. |

La matriz cubrió 320 × 568, 375 × 667, 430 × 932, 768 × 1024, 850 × 800, 900 × 800, 901 × 800, 1024 × 768, 1280 × 800 y 1440 × 900, en claro y oscuro. La revisión de foco agregó 667 × 375 en horizontal y alturas de 620 px en anchos de 850, 851, 900 y 901 px.

Se examinaron portada, acceso, registro y recuperación, confirmación de edad, Inicio, Agenda, Metas, pasos del asistente, Submeta y evidencias, Pomodoro, Perfil y actividad, Logros, Ranking, Preferencias, Administración y estados de error. Las pruebas de interacción se concentraron en 320 y 1280 px. La contingencia sin conexión se verificó aparte a 375 px.

## Hallazgos confirmados

| ID | Prioridad | Dónde aparece | Impacto |
|---|---|---|---|
| QA-01 | Alta | Agenda, solo en el árbol de trabajo | La vista de lista queda vacía y lanza una excepción cuando tiene submetas. |
| QA-02 | Alta | Navegación inferior del cliente, en horizontal y cerca del punto de corte | Un control puede recibir foco y quedar totalmente oculto bajo la barra fija. |
| QA-03 | Media | Administración, detalle de Evidencias, en móvil y escritorio | El menú lateral construye destinos incorrectos. Se confirmó un 404 al abrir Cuentas. |
| QA-04 | Media | Administración, menú móvil abierto | Tab mueve el foco a un botón tapado por el propio menú. |
| QA-05 | Baja | Perfil, a 320 px con datos de demo | El puntaje 1.240 se divide como «1.24» y «0». |

### QA-01 — La lista de Agenda no muestra las submetas

**Reproducción.** En la versión del árbol local, abre Login, elige «Probar demo» y entra en Agenda. Entre 320 y 900 px la vista se abre como lista. A 901 y 1280 px, el error aparece al activar «Vista de lista».

**Observado.** La excepción es `ReferenceError: key12 is not defined` al asignar `data-date`. Se reprodujo en ocho anchos. La compilación del commit con `key` sí muestra las submetas y permite abrir su detalle.

**Corrección sugerida.** Resolver la referencia al día y verificar la vista de lista con submetas y el cambio de vista desde calendario. [Render de Agenda](../../frontend/pages/agenda/agenda.js#L181)

### QA-02 — La barra inferior oculta controles enfocados

**Reproducción.** En la demo, abre Preferencias a 851 × 620, enfoca «Recibir notificaciones push» y pulsa Tab. Repite a 667 × 375.

**Observado.** «Revisar el aviso de IA» recibe foco completamente detrás de la barra. A 851 × 620, la barra empieza en y=556 y el botón ocupa aproximadamente y=576–620. A 901 × 620 el botón queda visible con la navegación en la cabecera. La misma revisión detectó controles total o parcialmente cubiertos en Inicio, Ranking, Agenda, Nueva meta, Pomodoro y Perfil, según el tamaño. Logros se incluyó en la comprobación.

**Corrección sugerida.** Reservar la altura de la barra fija en el área útil de desplazamiento de todas las vistas, incluido el margen seguro del dispositivo. Verificar Tab en ambos sentidos en horizontal y a los lados de 900 px. [Navegación fija](../../frontend/pages/shared/client-header.css#L113) · [Espaciado de páginas de cliente](../../frontend/pages/shared/client-pages.css#L66)

### QA-03 — El menú de Evidencias apunta a rutas incorrectas

**Reproducción.** Abre el detalle de ejemplo en `/admin/evidence-list/detail/?demo=1&id=1-1`. En móvil abre «Menú». Elige «Cuentas».

**Observado.** El destino es `/admin/evidence-list/accounts/` y devuelve HTTP 404 en el servidor local. Panel apunta al listado de Evidencias. Ranking, Métricas y Error persistente también se resuelven debajo de `/admin/evidence-list/`. Los destinos inspeccionados coinciden a 320 y 1280 px.

**Corrección sugerida.** Pasar la base administrativa al montar el menú del detalle, como hacen las otras vistas anidadas, y comprobar sus seis destinos. [Entrada del detalle](../../frontend/pages/admin/evidence-list/detail/detail.js#L6)

### QA-04 — El foco sale del menú móvil mientras sigue abierto

**Reproducción.** En Administración, abre el menú móvil, navega con teclado hasta el último enlace lateral y pulsa Tab.

**Observado.** El foco pasa al botón que abre el menú mientras el panel sigue abierto, a 320, 375 y 768 px. A 320 px se verificó que el menú cubre el botón. Escape cierra el menú y devuelve el foco al disparador.

**Corrección sugerida.** Mantener el foco en controles visibles mientras la capa esté abierta, o cerrar el panel al salir del menú. [Gestión de foco](../../frontend/pages/admin/admin-ui.js#L300)

### QA-05 — El puntaje de Perfil se parte entre dígitos

**Reproducción.** Entra en la demo, abre Perfil a 320 × 568 y observa «Puntaje».

**Observado.** `1.240` ocupa dos líneas. El primer renglón muestra `1.24` y el siguiente `0`. Se verificó una sola línea en las muestras de 375 px y superiores.

**Corrección sugerida.** Dar más ancho a las métricas en pantallas estrechas o ajustar su tipografía para mantener juntos los valores. Incluir un puntaje con más dígitos en la regresión. [Estilos de métricas](../../frontend/pages/profile/profile.css#L23)

## Recorridos que pasaron

- Portada → Login, validación de Login y Registro, recuperación con código de ejemplo y reactivación del envío tras el límite de intentos.
- Entrada a la demo desde Login y Registro, datos de ejemplo y aislamiento respecto al uso normal.
- Agenda en el commit guardado, apertura de submetas, creación de una meta de 27 horas distribuida en tres fechas y persistencia del desglose simulado.
- Cambio de año y consulta con teclado en el calendario de Perfil, enlace a Logros, guardado de preferencias, persistencia del tema y de las sesiones de Pomodoro.
- Envío simulado de evidencia, actualización de puntaje, reintento manual ante 503 y cierre local de un error persistente en Administración.
- Contingencia sin conexión a 375 px. Al detener el servidor, la navegación a Agenda mostró `/offline/index.html?volver=agenda` con cuatro submetas locales en solo lectura.

## Límites y trazabilidad

- La evidencia corresponde a Chrome de escritorio con emulación. Quedan pendientes Firefox, Edge, Safari, Chrome Android y Safari iOS en dispositivos reales, además de la auditoría completa con tecnologías de asistencia. La prueba de reflujo y foco aporta evidencia parcial para RNF-009 y RNF-010.
- Los recorridos ejercitan la demo, las validaciones locales, los adaptadores simulados y los estados de vista previa. Autenticación real, correo, notificaciones push, evaluación real de evidencias y respuestas de una API de producción quedaron fuera de la verificación.
- RF-PER-016 aún describe una alternativa textual en forma de tabla o lista. La interfaz vigente ofrece detalle diario por teclado, cursor y toque. El SRS conserva el requisito de una vista textual que se retiró por decisión de producto.
- La cabecera de Administración en el frontend conserva «Ver como» para alternar niveles de la demo. Los mockups actuales muestran el nivel como etiqueta. Es una diferencia entre diseño e implementación, separada de los defectos anteriores.

[Requisitos del sistema](../01-analysis/SRS.md) · [Configuración de rutas](../../frontend/vite.config.js) · [Catálogo de pantallas](../02-design/mockups/README.md)

## Verificación en la rama de correcciones

La rama `fix/frontend-responsive-audit` parte de `origin/main`. Se conservaron arriba los resultados originales de la auditoría para que cada hallazgo pueda reproducirse en su versión de referencia.

| ID | Resultado de la regresión en Chrome |
|---|---|
| QA-01 | La lista muestra las submetas en los ocho anchos comprobados. El acceso al detalle y el salto a un día desde el calendario funcionan. El cambio local de `key12` volvió a `key`, que ya era el valor del commit base. |
| QA-02 | Los 225 controles comprobados en ocho pantallas quedaron visibles al enfocar. Tab y Shift+Tab pasaron en Preferencias a 667 × 375, 851 × 620 y 901 × 620. A 667 × 375 con texto al 200 %, la barra creció de 64 a 80 px y el foco siguió visible. |
| QA-03 | Los seis enlaces del detalle de Evidencias resuelven las rutas administrativas. El acceso a Cuentas se verificó en seis anchos, de 320 a 1280 px. |
| QA-04 | El menú móvil conservó el foco con Tab y Shift+Tab. Escape lo cerró y devolvió el foco a Menú. El paso a escritorio liberó los controles del panel. |
| QA-05 | Los puntajes `1.240` y `124.456` quedaron completos en una línea en los anchos de 320, 375, 768 y 1280 px. |

La compilación de producción, los 34 casos dirigidos y las 1.420 combinaciones de la matriz completa pasaron. La matriz revisó las 32 rutas, ambos temas y dos componentes aislados. No detectó errores de JavaScript, respuestas HTTP fallidas ni desbordamiento horizontal global.
