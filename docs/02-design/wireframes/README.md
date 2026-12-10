# Wireframes de baja fidelidad — FocusStrike (fase 4, parte 2)

| Versión | Fecha | Autor | Cambio |
|---|---|---|---|
| 0.2 | 2026-12-09 | Equipo FocusStrike | Portada pública sincronizada con el frontend vigente. |
| 0.1 (rev.7) | 2026-11-20 | disenador-ui-ux | Rev.7 (V7-002, V7-003): PAN-021 con 50 + 50 = 100 y tope 90; PAN-023/024 con la celda enfocada «27/10/2026, activo, 3 submetas»; se regeneran 11 SVG (PAN-021 ×3, PAN-023 ×4, PAN-024 ×4). |
| 0.1 (rev.6) | 2026-11-20 | disenador-ui-ux | Datos de ejemplo alineados con los mockups (Ana Gómez: días activos, racha, fechas de logros; Marta Ríos en PAN-044; «Caminar 1 h»); se regeneran 21 wireframes. |
| 0.1 (rev.3) | 2026-11-02 | disenador-ui-ux | Rev.3 (validación F4a): RF-META-021 en PAN-010/011; PAN-032 por nivel (D-68); PAN-048 con variantes por código; PAN-019 reloj dentro de la tarjeta; ejemplo de PAN-012/014 coherente; se regeneran los wireframes. |
| 0.1 | 2026-11-02 | disenador-ui-ux | Wireframes de las 54 PAN en escritorio (1280 px), móvil (375 px), estados y reflujo a 320 px. Generados con `herramientas/generar_wireframes.py`. |
| 0.1 (rev.2) | 2026-11-02 | disenador-ui-ux | Nota de PAN-031 y PAN-032 alineada con BR-021 y D-68 (moderador: administradores en solo lectura); se regeneran los wireframes |

## Estado por lotes

- Lote 1 (visitante y cliente, PAN-001 a PAN-029): **hecho**.
- Lote 2 (administración, PAN-030 a PAN-046): **hecho**.
- Lote 3 (errores y estados de sistema, PAN-047 a PAN-054): **hecho**.
- Los mockups de alta fidelidad de las mismas pantallas están en el [catálogo de mockups](../mockups/README.md).

Total: 54 PAN, 176 SVG (54 escritorio, 54 móvil, 54 estados, 14 reflujo 320 px), más 2 SVG de la portada.

## Origen

Los SVG parten de las especificaciones y herramientas del repositorio de diseño original y usan los identificadores en inglés del catálogo de mockups. Los 176 SVG PAN son referencias de esa fase. Las anotaciones de cabecera, navegación, foco y rutas de esos archivos corresponden al diseño original. La referencia vigente para ese patrón está en la [cabecera de cliente y tema global](../mockups/README.md#cabecera-de-cliente-y-tema-global).

El archivo [index.json](index.json) agrupa las variantes por identificador PAN.

## Convenciones

- **Nombres:** `PAN-nnn_slug_desktop.svg` (1280 px), `_mobile.svg` (375 px), `_states.svg` (paneles móviles de 375 px, uno por estado) y `_320.svg` (chequeo de reflujo, solo pantallas con tabla o calendario: la tabla se vuelve tarjetas y no hay desplazamiento horizontal, RNF-010 y WCAG 1.4.10).
- **Cada SVG:** `<title>` y `<desc>` accesibles, atributo `data-pan`, texto real en `<text>` y un `<g id>` por región; abre en Figma, Penpot o Inkscape.
- **Anotaciones (franja inferior de cada wireframe de pantalla):** ficha, orden de foco, landmarks ARIA, componentes COMP-xx, endpoints, navegación (acción a PAN destino) y estados.
- **Leyenda visual:** círculo índigo numerado = orden de foco (Tab) en orden de DOM: 1 «Saltar al contenido», 2 menú de usuario, 3 navegación (escritorio; en móvil la barra inferior va al final), luego el contenido; recuadro punteado índigo = landmark ARIA (`banner`, `navigation`, `main`, `form`, `dialog`); etiqueta gris = componente; «→ PAN-nnn» = navegación; campo a la derecha de la etiqueta en tipografía monoespaciada = nombre del campo en el contrato OpenAPI.
- **Layouts:** `PUB` tarjeta centrada (en inicio de sesión con columna de marca decorativa en escritorio), `APP` cabecera + barra lateral (escritorio) o inferior (móvil), `ADM` cabecera con nivel + barra lateral o cajón filtrados por nivel, `MODAL` diálogo centrado (escritorio) u hoja inferior (móvil), `SYS` estados de sistema.
- **Estados (`_states.svg`):** Cargando (esqueleto), Vacío, Error recuperable, Éxito, Validación 422, Conflicto 409, Límite 429, Sin permiso, Sin consentimiento de IA, 18+ pendiente, Espera larga de IA (con cancelar y salida manual) y Sin conexión, según la columna *Estados* de `pantallas.md`; más paneles propios (p. ej. los 8 estados de la submeta en PAN-018, rechazos de archivo en PAN-019, casos de puntaje en PAN-021). Los de confirmación son los modales PAN-029, 035 a 038 y 046.
- Las pantallas son baja fidelidad: sin color de marca, sin iconos finales ni ilustraciones («Ilus.»).

## Portada pública

La revisión 0.2 sincroniza los dos SVG de la portada `/`, en escala de grises. [Escritorio (1440 px)](landing-page_desktop.svg) · [Móvil (390 px)](landing-page_mobile.svg)

En la cabecera se muestran el selector y «Dejar una opinión». Escritorio añade «Comenzar». En el hero, «Comienza ahora» tiene relleno y «Explorar funciones» usa contorno. La simulación Pomodoro mantiene la cuadrícula decorativa.

Los destinos, el comportamiento adaptable y las comprobaciones de accesibilidad están en el [catálogo de mockups](../mockups/README.md#portada-pública).

## Índice

| PAN | Pantalla | Archivos | Estado |
|---|---|---|---|
| PAN-001 | Registro | [PAN-001_register_desktop.svg](PAN-001_register_desktop.svg), [PAN-001_register_states.svg](PAN-001_register_states.svg), [PAN-001_register_mobile.svg](PAN-001_register_mobile.svg) | Hecha |
| PAN-002 | Inicio de sesión | [PAN-002_login_desktop.svg](PAN-002_login_desktop.svg), [PAN-002_login_states.svg](PAN-002_login_states.svg), [PAN-002_login_mobile.svg](PAN-002_login_mobile.svg) | Hecha |
| PAN-003 | Recuperar contraseña: solicitar código | [PAN-003_recover-request_desktop.svg](PAN-003_recover-request_desktop.svg), [PAN-003_recover-request_states.svg](PAN-003_recover-request_states.svg), [PAN-003_recover-request_mobile.svg](PAN-003_recover-request_mobile.svg) | Hecha |
| PAN-004 | Recuperar contraseña: restablecer | [PAN-004_recover-reset_desktop.svg](PAN-004_recover-reset_desktop.svg), [PAN-004_recover-reset_states.svg](PAN-004_recover-reset_states.svg), [PAN-004_recover-reset_mobile.svg](PAN-004_recover-reset_mobile.svg) | Hecha |
| PAN-005 | Declaración de mayoría de edad pendiente | [PAN-005_age-confirmation_desktop.svg](PAN-005_age-confirmation_desktop.svg), [PAN-005_age-confirmation_states.svg](PAN-005_age-confirmation_states.svg), [PAN-005_age-confirmation_mobile.svg](PAN-005_age-confirmation_mobile.svg) | Hecha |
| PAN-006 | Inicio | [PAN-006_home_desktop.svg](PAN-006_home_desktop.svg), [PAN-006_home_states.svg](PAN-006_home_states.svg), [PAN-006_home_mobile.svg](PAN-006_home_mobile.svg) | Hecha |
| PAN-007 | Agenda | [PAN-007_agenda_320.svg](PAN-007_agenda_320.svg), [PAN-007_agenda_desktop.svg](PAN-007_agenda_desktop.svg), [PAN-007_agenda_states.svg](PAN-007_agenda_states.svg), [PAN-007_agenda_mobile.svg](PAN-007_agenda_mobile.svg) | Hecha |
| PAN-008 | Mis metas | [PAN-008_my-goals_desktop.svg](PAN-008_my-goals_desktop.svg), [PAN-008_my-goals_states.svg](PAN-008_my-goals_states.svg), [PAN-008_my-goals_mobile.svg](PAN-008_my-goals_mobile.svg) | Hecha |
| PAN-009 | Detalle de meta | [PAN-009_goal-detail_desktop.svg](PAN-009_goal-detail_desktop.svg), [PAN-009_goal-detail_states.svg](PAN-009_goal-detail_states.svg), [PAN-009_goal-detail_mobile.svg](PAN-009_goal-detail_mobile.svg) | Hecha |
| PAN-010 | Crear meta (paso 1): datos | [PAN-010_create-goal-step1_desktop.svg](PAN-010_create-goal-step1_desktop.svg), [PAN-010_create-goal-step1_states.svg](PAN-010_create-goal-step1_states.svg), [PAN-010_create-goal-step1_mobile.svg](PAN-010_create-goal-step1_mobile.svg) | Hecha |
| PAN-011 | Crear meta (paso 2): fechas de trabajo | [PAN-011_create-goal-step2_320.svg](PAN-011_create-goal-step2_320.svg), [PAN-011_create-goal-step2_desktop.svg](PAN-011_create-goal-step2_desktop.svg), [PAN-011_create-goal-step2_states.svg](PAN-011_create-goal-step2_states.svg), [PAN-011_create-goal-step2_mobile.svg](PAN-011_create-goal-step2_mobile.svg) | Hecha |
| PAN-012 | Crear meta: recomendación de IA (más de 12 h por día) | [PAN-012_ai-recommendation_desktop.svg](PAN-012_ai-recommendation_desktop.svg), [PAN-012_ai-recommendation_states.svg](PAN-012_ai-recommendation_states.svg), [PAN-012_ai-recommendation_mobile.svg](PAN-012_ai-recommendation_mobile.svg) | Hecha |
| PAN-013 | Crear meta: tipo de desglose | [PAN-013_create-goal-breakdown_desktop.svg](PAN-013_create-goal-breakdown_desktop.svg), [PAN-013_create-goal-breakdown_states.svg](PAN-013_create-goal-breakdown_states.svg), [PAN-013_create-goal-breakdown_mobile.svg](PAN-013_create-goal-breakdown_mobile.svg) | Hecha |
| PAN-014 | Desglose manual de submetas | [PAN-014_manual-breakdown_320.svg](PAN-014_manual-breakdown_320.svg), [PAN-014_manual-breakdown_desktop.svg](PAN-014_manual-breakdown_desktop.svg), [PAN-014_manual-breakdown_states.svg](PAN-014_manual-breakdown_states.svg), [PAN-014_manual-breakdown_mobile.svg](PAN-014_manual-breakdown_mobile.svg) | Hecha |
| PAN-015 | Crear meta: resumen y guardar | [PAN-015_create-goal-summary_desktop.svg](PAN-015_create-goal-summary_desktop.svg), [PAN-015_create-goal-summary_states.svg](PAN-015_create-goal-summary_states.svg), [PAN-015_create-goal-summary_mobile.svg](PAN-015_create-goal-summary_mobile.svg) | Hecha |
| PAN-016 | Desglose por IA: espera, resultado y fallo | [PAN-016_ai-wait_desktop.svg](PAN-016_ai-wait_desktop.svg), [PAN-016_ai-wait_states.svg](PAN-016_ai-wait_states.svg), [PAN-016_ai-wait_mobile.svg](PAN-016_ai-wait_mobile.svg) | Hecha |
| PAN-017 | Editar meta | [PAN-017_edit-goal_desktop.svg](PAN-017_edit-goal_desktop.svg), [PAN-017_edit-goal_states.svg](PAN-017_edit-goal_states.svg), [PAN-017_edit-goal_mobile.svg](PAN-017_edit-goal_mobile.svg) | Hecha |
| PAN-018 | Detalle de submeta | [PAN-018_subgoal-detail_desktop.svg](PAN-018_subgoal-detail_desktop.svg), [PAN-018_subgoal-detail_states.svg](PAN-018_subgoal-detail_states.svg), [PAN-018_subgoal-detail_mobile.svg](PAN-018_subgoal-detail_mobile.svg) | Hecha |
| PAN-019 | Cargar evidencia (1.er y 2.º envío) | [PAN-019_upload-evidence_desktop.svg](PAN-019_upload-evidence_desktop.svg), [PAN-019_upload-evidence_states.svg](PAN-019_upload-evidence_states.svg), [PAN-019_upload-evidence_mobile.svg](PAN-019_upload-evidence_mobile.svg) | Hecha |
| PAN-020 | Estado de la evaluación y reintento | [PAN-020_evaluation-status_desktop.svg](PAN-020_evaluation-status_desktop.svg), [PAN-020_evaluation-status_states.svg](PAN-020_evaluation-status_states.svg), [PAN-020_evaluation-status_mobile.svg](PAN-020_evaluation-status_mobile.svg) | Hecha |
| PAN-021 | Resultado y puntaje de la submeta | [PAN-021_result_desktop.svg](PAN-021_result_desktop.svg), [PAN-021_result_states.svg](PAN-021_result_states.svg), [PAN-021_result_mobile.svg](PAN-021_result_mobile.svg) | Hecha |
| PAN-022 | Pomodoro | [PAN-022_pomodoro_320.svg](PAN-022_pomodoro_320.svg), [PAN-022_pomodoro_desktop.svg](PAN-022_pomodoro_desktop.svg), [PAN-022_pomodoro_states.svg](PAN-022_pomodoro_states.svg), [PAN-022_pomodoro_mobile.svg](PAN-022_pomodoro_mobile.svg) | Hecha |
| PAN-023 | Perfil | [PAN-023_profile_320.svg](PAN-023_profile_320.svg), [PAN-023_profile_desktop.svg](PAN-023_profile_desktop.svg), [PAN-023_profile_states.svg](PAN-023_profile_states.svg), [PAN-023_profile_mobile.svg](PAN-023_profile_mobile.svg) | Hecha |
| PAN-024 | Calendario de actividad: detalle y tabla | [PAN-024_activity-calendar_320.svg](PAN-024_activity-calendar_320.svg), [PAN-024_activity-calendar_desktop.svg](PAN-024_activity-calendar_desktop.svg), [PAN-024_activity-calendar_states.svg](PAN-024_activity-calendar_states.svg), [PAN-024_activity-calendar_mobile.svg](PAN-024_activity-calendar_mobile.svg) | Hecha |
| PAN-025 | Logros | [PAN-025_achievements_desktop.svg](PAN-025_achievements_desktop.svg), [PAN-025_achievements_states.svg](PAN-025_achievements_states.svg), [PAN-025_achievements_mobile.svg](PAN-025_achievements_mobile.svg) | Hecha |
| PAN-026 | Ranking global | [PAN-026_ranking_320.svg](PAN-026_ranking_320.svg), [PAN-026_ranking_desktop.svg](PAN-026_ranking_desktop.svg), [PAN-026_ranking_states.svg](PAN-026_ranking_states.svg), [PAN-026_ranking_mobile.svg](PAN-026_ranking_mobile.svg) | Hecha |
| PAN-027 | Preferencias de cuenta | [PAN-027_preferences_desktop.svg](PAN-027_preferences_desktop.svg), [PAN-027_preferences_states.svg](PAN-027_preferences_states.svg), [PAN-027_preferences_mobile.svg](PAN-027_preferences_mobile.svg) | Hecha |
| PAN-028 | Aviso de consentimiento de IA | [PAN-028_ai-notice_desktop.svg](PAN-028_ai-notice_desktop.svg), [PAN-028_ai-notice_states.svg](PAN-028_ai-notice_states.svg), [PAN-028_ai-notice_mobile.svg](PAN-028_ai-notice_mobile.svg) | Hecha |
| PAN-029 | Confirmar eliminación de meta | [PAN-029_confirm-delete-goal_desktop.svg](PAN-029_confirm-delete-goal_desktop.svg), [PAN-029_confirm-delete-goal_states.svg](PAN-029_confirm-delete-goal_states.svg), [PAN-029_confirm-delete-goal_mobile.svg](PAN-029_confirm-delete-goal_mobile.svg) | Hecha |
| PAN-030 | Panel de administración | [PAN-030_admin-panel_desktop.svg](PAN-030_admin-panel_desktop.svg), [PAN-030_admin-panel_states.svg](PAN-030_admin-panel_states.svg), [PAN-030_admin-panel_mobile.svg](PAN-030_admin-panel_mobile.svg) | Hecha |
| PAN-031 | Cuentas: listado | [PAN-031_accounts-list_320.svg](PAN-031_accounts-list_320.svg), [PAN-031_accounts-list_desktop.svg](PAN-031_accounts-list_desktop.svg), [PAN-031_accounts-list_states.svg](PAN-031_accounts-list_states.svg), [PAN-031_accounts-list_mobile.svg](PAN-031_accounts-list_mobile.svg) | Hecha |
| PAN-032 | Cuenta: detalle | [PAN-032_account-detail_desktop.svg](PAN-032_account-detail_desktop.svg), [PAN-032_account-detail_states.svg](PAN-032_account-detail_states.svg), [PAN-032_account-detail_mobile.svg](PAN-032_account-detail_mobile.svg) | Hecha |
| PAN-033 | Cuentas: crear | [PAN-033_accounts-create_desktop.svg](PAN-033_accounts-create_desktop.svg), [PAN-033_accounts-create_states.svg](PAN-033_accounts-create_states.svg), [PAN-033_accounts-create_mobile.svg](PAN-033_accounts-create_mobile.svg) | Hecha |
| PAN-034 | Cuentas: editar | [PAN-034_accounts-edit_desktop.svg](PAN-034_accounts-edit_desktop.svg), [PAN-034_accounts-edit_states.svg](PAN-034_accounts-edit_states.svg), [PAN-034_accounts-edit_mobile.svg](PAN-034_accounts-edit_mobile.svg) | Hecha |
| PAN-035 | Bloquear o desbloquear cuenta | [PAN-035_block-account_desktop.svg](PAN-035_block-account_desktop.svg), [PAN-035_block-account_states.svg](PAN-035_block-account_states.svg), [PAN-035_block-account_mobile.svg](PAN-035_block-account_mobile.svg) | Hecha |
| PAN-036 | Cambiar rol de la cuenta | [PAN-036_change-role_desktop.svg](PAN-036_change-role_desktop.svg), [PAN-036_change-role_states.svg](PAN-036_change-role_states.svg), [PAN-036_change-role_mobile.svg](PAN-036_change-role_mobile.svg) | Hecha |
| PAN-037 | Cambiar nivel de acceso | [PAN-037_change-level_desktop.svg](PAN-037_change-level_desktop.svg), [PAN-037_change-level_states.svg](PAN-037_change-level_states.svg), [PAN-037_change-level_mobile.svg](PAN-037_change-level_mobile.svg) | Hecha |
| PAN-038 | Eliminar cuenta | [PAN-038_delete-account_desktop.svg](PAN-038_delete-account_desktop.svg), [PAN-038_delete-account_states.svg](PAN-038_delete-account_states.svg), [PAN-038_delete-account_mobile.svg](PAN-038_delete-account_mobile.svg) | Hecha |
| PAN-039 | Métricas de la aplicación | [PAN-039_app-metrics_desktop.svg](PAN-039_app-metrics_desktop.svg), [PAN-039_app-metrics_states.svg](PAN-039_app-metrics_states.svg), [PAN-039_app-metrics_mobile.svg](PAN-039_app-metrics_mobile.svg) | Hecha |
| PAN-040 | Métricas del uso del LLM | [PAN-040_llm-metrics_320.svg](PAN-040_llm-metrics_320.svg), [PAN-040_llm-metrics_desktop.svg](PAN-040_llm-metrics_desktop.svg), [PAN-040_llm-metrics_states.svg](PAN-040_llm-metrics_states.svg), [PAN-040_llm-metrics_mobile.svg](PAN-040_llm-metrics_mobile.svg) | Hecha |
| PAN-041 | Evidencias: listado | [PAN-041_evidence-list_320.svg](PAN-041_evidence-list_320.svg), [PAN-041_evidence-list_desktop.svg](PAN-041_evidence-list_desktop.svg), [PAN-041_evidence-list_states.svg](PAN-041_evidence-list_states.svg), [PAN-041_evidence-list_mobile.svg](PAN-041_evidence-list_mobile.svg) | Hecha |
| PAN-042 | Evidencia: detalle y archivo | [PAN-042_evidence-detail_desktop.svg](PAN-042_evidence-detail_desktop.svg), [PAN-042_evidence-detail_states.svg](PAN-042_evidence-detail_states.svg), [PAN-042_evidence-detail_mobile.svg](PAN-042_evidence-detail_mobile.svg) | Hecha |
| PAN-043 | Ranking de administración | [PAN-043_admin-ranking_320.svg](PAN-043_admin-ranking_320.svg), [PAN-043_admin-ranking_desktop.svg](PAN-043_admin-ranking_desktop.svg), [PAN-043_admin-ranking_states.svg](PAN-043_admin-ranking_states.svg), [PAN-043_admin-ranking_mobile.svg](PAN-043_admin-ranking_mobile.svg) | Hecha |
| PAN-044 | Evaluaciones en Error persistente | [PAN-044_persistent-error_320.svg](PAN-044_persistent-error_320.svg), [PAN-044_persistent-error_desktop.svg](PAN-044_persistent-error_desktop.svg), [PAN-044_persistent-error_states.svg](PAN-044_persistent-error_states.svg), [PAN-044_persistent-error_mobile.svg](PAN-044_persistent-error_mobile.svg) | Hecha |
| PAN-045 | Cierre administrativo: detalle de la submeta | [PAN-045_admin-closure_320.svg](PAN-045_admin-closure_320.svg), [PAN-045_admin-closure_desktop.svg](PAN-045_admin-closure_desktop.svg), [PAN-045_admin-closure_states.svg](PAN-045_admin-closure_states.svg), [PAN-045_admin-closure_mobile.svg](PAN-045_admin-closure_mobile.svg) | Hecha |
| PAN-046 | Confirmar cierre administrativo | [PAN-046_confirm-admin-closure_desktop.svg](PAN-046_confirm-admin-closure_desktop.svg), [PAN-046_confirm-admin-closure_states.svg](PAN-046_confirm-admin-closure_states.svg), [PAN-046_confirm-admin-closure_mobile.svg](PAN-046_confirm-admin-closure_mobile.svg) | Hecha |
| PAN-047 | Sesión cerrada o expirada | [PAN-047_session-expired_desktop.svg](PAN-047_session-expired_desktop.svg), [PAN-047_session-expired_states.svg](PAN-047_session-expired_states.svg), [PAN-047_session-expired_mobile.svg](PAN-047_session-expired_mobile.svg) | Hecha |
| PAN-048 | Error 403: sin permiso | [PAN-048_error-403-age-confirmation_desktop.svg](PAN-048_error-403-age-confirmation_desktop.svg), [PAN-048_error-403-age-confirmation_states.svg](PAN-048_error-403-age-confirmation_states.svg), [PAN-048_error-403-age-confirmation_mobile.svg](PAN-048_error-403-age-confirmation_mobile.svg) | Hecha |
| PAN-049 | Error 404: no encontrado | [PAN-049_error-404_desktop.svg](PAN-049_error-404_desktop.svg), [PAN-049_error-404_states.svg](PAN-049_error-404_states.svg), [PAN-049_error-404_mobile.svg](PAN-049_error-404_mobile.svg) | Hecha |
| PAN-050 | Error 409: conflicto | [PAN-050_error-409_320.svg](PAN-050_error-409_320.svg), [PAN-050_error-409_desktop.svg](PAN-050_error-409_desktop.svg), [PAN-050_error-409_states.svg](PAN-050_error-409_states.svg), [PAN-050_error-409_mobile.svg](PAN-050_error-409_mobile.svg) | Hecha |
| PAN-051 | Error 422: errores de validación (patrón) | [PAN-051_error-422_desktop.svg](PAN-051_error-422_desktop.svg), [PAN-051_error-422_states.svg](PAN-051_error-422_states.svg), [PAN-051_error-422_mobile.svg](PAN-051_error-422_mobile.svg) | Hecha |
| PAN-052 | Error 429: demasiados intentos o solicitudes | [PAN-052_error-429_desktop.svg](PAN-052_error-429_desktop.svg), [PAN-052_error-429_states.svg](PAN-052_error-429_states.svg), [PAN-052_error-429_mobile.svg](PAN-052_error-429_mobile.svg) | Hecha |
| PAN-053 | Error 5xx: fallo del servidor o servicio no disponible | [PAN-053_error-5xx_desktop.svg](PAN-053_error-5xx_desktop.svg), [PAN-053_error-5xx_states.svg](PAN-053_error-5xx_states.svg), [PAN-053_error-5xx_mobile.svg](PAN-053_error-5xx_mobile.svg) | Hecha |
| PAN-054 | Sin conexión | [PAN-054_offline_desktop.svg](PAN-054_offline_desktop.svg), [PAN-054_offline_states.svg](PAN-054_offline_states.svg), [PAN-054_offline_mobile.svg](PAN-054_offline_mobile.svg) | Hecha |
