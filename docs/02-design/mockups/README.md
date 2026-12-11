# Mockups de alta fidelidad — FocusStrike

| Versión | Fecha | Autor | Cambio |
|---|---|---|---|
| 0.3 | 2026-12-10 | Equipo FocusStrike | Fondos, paleta y superficies sincronizados en las 220 variantes. Cabeceras, acceso a la demo y actividad anual actualizados. |
| 0.2 | 2026-12-09 | Equipo FocusStrike | Portada y cabecera de Inicio sincronizadas con el frontend vigente. |
| 0.1 | 2026-11-11 | Equipo FocusStrike | Línea base |

## Qué son

Mockups de alta fidelidad de las **54 pantallas** (PAN-001 a PAN-054) de la interfaz de FocusStrike: pantallas del visitante y del cliente, administración, modales y estados de sistema (errores, sesión expirada, sin conexión). Cada pantalla se entrega en escritorio y móvil, en tema claro y oscuro: **54 × 4 = 216 archivos SVG**.

La revisión 0.3 aplica el acabado del frontend del commit `8ead13e` a los 216 SVG de las PAN y a los cuatro de la portada. Los SVG conservan sus escenas de ejemplo y representan estados de diseño. Se actualizaron las cabeceras de cliente y administración, las entradas a la demo de Login y Registro y el calendario anual de Perfil.

Las 54 PAN cubren 31 entradas de Vite, 21 estados o diálogos que se presentan dentro de esas entradas y dos componentes aislados, PAN-047 y PAN-048. La portada es la entrada 32 y queda fuera de la numeración PAN. El comportamiento del frontend incluye validaciones y persistencia local. Los estados que requieren una API siguen siendo referencias de diseño. [Entradas de Vite](../../../frontend/vite.config.js)

Los SVG son editables: el texto es real (`<text>`), cada componente es un grupo `<g>` con `id` y `data-name`, y los íconos son trazos. Cada mockup muestra el estado más representativo de su pantalla; el detalle está en el `<desc>` de cada SVG. Los datos de ejemplo (personas, metas, puntajes) son ficticios.

## Organización y nombres

`PAN-nnn_nombre_{desktop|mobile}_{light|dark}.svg`

- `PAN-nnn`: identificador de la pantalla.
- `nombre`: nombre corto de la pantalla en minúsculas y con guiones.
- `desktop` (artboard de 1280 px de ancho) o `mobile` (375 px). La portada usa 1440 y 390 px.
- `light` (tema claro) o `dark` (tema oscuro).

Cada pantalla tiene una carpeta con su número y nombre, de `001-register/` a `054-offline/`. La portada se agrupa en `000-landing-page/`. Cada carpeta contiene sus cuatro variantes. [Ejemplo de registro](001-register/PAN-001_register_desktop_light.svg)

## Cómo abrirlos

- **Ver:** cualquier navegador moderno (arrastrar el archivo a una ventana).
- **Editar o importar:** Figma, Penpot, Sketch e Illustrator abren SVG y conservan las capas por grupo. La tipografía es Inter; si no está instalada, el programa usará una alternativa.

## Enlace de Figma

**Enlace de Figma:** _pendiente — agrega aquí el enlace del archivo_

## Portada pública

| Dispositivo | Tema claro | Tema oscuro |
|---|---|---|
| Escritorio | [Escritorio claro](000-landing-page/landing-page_desktop_light.svg) | [Escritorio oscuro](000-landing-page/landing-page_desktop_dark.svg) |
| Móvil | [Móvil claro](000-landing-page/landing-page_mobile_light.svg) | [Móvil oscuro](000-landing-page/landing-page_mobile_dark.svg) |

| Región | Control | Destino y comportamiento |
|---|---|---|
| Cabecera | Marca FocusStrike | `/`. |
| Cabecera | Dejar una opinión | Abre el formulario externo de Google Forms en la misma pestaña. El envío y su confirmación se gestionan allí. |
| Cabecera | Comenzar | `/login/` (PAN-002). Visible por encima de 700 px. |
| Cabecera | Selector de tema | Al extremo derecho. Luna en claro y sol en oscuro. El icono indica el tema que se aplicará al activar el botón. |
| Hero | Comienza ahora | Acción primaria con relleno que lleva a `/login/` en ambos tamaños. |
| Hero | Explorar funciones | Acción secundaria con contorno que lleva a `#funciones` en ambos tamaños. |
| Cierre | Crear una cuenta | `/register/` (PAN-001). |

El brillo radial del hero usa el acento al 25 % en claro y al 9 % en oscuro en su punto de máxima intensidad. La cuadrícula de Pomodoro y su destello son decorativos. La celda responde al ratón con puntero fino y se oculta con puntero táctil o movimiento reducido. La portada muestra contenido ilustrativo estático.

Fuentes del frontend. [HTML de portada](../../../frontend/pages/index.html) · [estilos y punto de corte](../../../frontend/pages/landing.css) · [comportamiento de la cuadrícula](../../../frontend/pages/landing.js).

## Cabecera de cliente y tema global

La cabecera compartida usa los mismos cinco enlaces en ambas disposiciones. Se muestran en la cabecera por encima de 900 px y en una barra fija inferior hasta 900 px. La sección actual usa `aria-current="page"` y un tratamiento visual con mayor peso tipográfico y fondo de acento.

| Control | Ruta o acción | Pantalla |
|---|---|---|
| Logo FocusStrike e Inicio | `/home/` | PAN-006 |
| Agenda | `/agenda/` | PAN-007 |
| Metas | `/metas/` | PAN-008 |
| Ranking | `/ranking/` | PAN-026 |
| Perfil | `/profile/` | PAN-023 |
| Avatar | Acceso directo a `/preferences/`, con nombre accesible «Preferencias de cuenta» | PAN-027 |
| Selector | Cambia entre claro y oscuro en la propia página | Global |

El recorrido de la demo empieza en «Probar demo» de Registro o Login y abre `/home/`. La sesión del navegador conserva el modo durante la navegación y el almacenamiento local guarda las metas, las sesiones de Pomodoro y las preferencias de la demo. El avatar «A» identifica la cuenta ficticia en los mockups de cliente. [Entrada a la demo](../../../frontend/pages/shared/demo-entry.js)

El selector está disponible en la portada, las pantallas de cliente, administración y las vistas de sistema que lo integran. Inicio de sesión, registro y las dos vistas de recuperación aplican el tema global y omiten el selector. El módulo usa la preferencia del sistema como valor inicial y conserva el cambio explícito en el navegador con `focusstrike-landing-theme`. Si el almacenamiento está bloqueado, el cambio se aplica durante la visita a esa página.

Referencia visual de la cabecera de Inicio. [Escritorio claro](006-home/PAN-006_home_desktop_light.svg) · [escritorio oscuro](006-home/PAN-006_home_desktop_dark.svg) · [móvil claro](006-home/PAN-006_home_mobile_light.svg) · [móvil oscuro](006-home/PAN-006_home_mobile_dark.svg).

Fuentes del frontend. [Plantilla](../../../frontend/pages/shared/client-header.html) · [enlaces y estado actual](../../../frontend/pages/shared/client-header.js) · [estilos](../../../frontend/pages/shared/client-header.css) · [selector global](../../../frontend/pages/shared/theme.js).

## Paleta y comprobación

- La aplicación usa `--canvas`. El valor base es `#F5F7FA` en claro y `#161A20` en oscuro, con una cuadrícula de 32 px y un destello que se funde con el color de página. La portada tiene sus propios efectos locales. PAN-048 conserva la superficie móvil de su componente aislado.
- Las tarjetas, cabeceras y acciones primarias representan `--card-background`, `--feature-background`, `--chrome-background` y `--accent-action` con degradados SVG editables. Los campos conservan `--surface` y `--field-border`. [Tokens base](../../../frontend/pages/shared/base.css)
- En PAN-023 y PAN-024, el calendario anual muestra los años a la derecha y el detalle diario fuera de la cuadrícula. PAN-023 conserva «Ver logros». Los 365 días del año ilustrado tienen grupos editables y el día seleccionado representa la única parada de tabulación de la cuadrícula. [Calendario de actividad](../../../frontend/components/activity-calendar/calendar.js)
- Se validaron los 220 SVG como XML, sus identificadores y referencias internas y su renderizado en claro y oscuro. Los mockups documentan la apariencia y las áreas de los controles. [RNF-009 y RNF-010](../../01-analysis/SRS.md)

## Índice de pantallas (54)

Cada fila corresponde a cuatro archivos (`desktop`/`mobile` × `light`/`dark`).

| PAN | Pantalla | Tipo | Actor | Carpeta |
|---|---|---|---|---|
| PAN-001 | Registro | Pantalla | visitante | [001-register](001-register/) |
| PAN-002 | Inicio de sesión | Pantalla | visitante | [002-login](002-login/) |
| PAN-003 | Recuperar contraseña: solicitar código | Pantalla | visitante | [003-recover-request](003-recover-request/) |
| PAN-004 | Recuperar contraseña: restablecer | Pantalla | visitante | [004-recover-reset](004-recover-reset/) |
| PAN-005 | Declaración de mayoría de edad pendiente | Pantalla | cliente | [005-age-confirmation](005-age-confirmation/) |
| PAN-006 | Inicio | Pantalla | cliente | [006-home](006-home/) |
| PAN-007 | Agenda | Pantalla | cliente | [007-agenda](007-agenda/) |
| PAN-008 | Mis metas | Pantalla | cliente | [008-my-goals](008-my-goals/) |
| PAN-009 | Detalle de meta | Pantalla | cliente | [009-goal-detail](009-goal-detail/) |
| PAN-010 | Crear meta (paso 1): datos | Pantalla | cliente | [010-create-goal-step1](010-create-goal-step1/) |
| PAN-011 | Crear meta (paso 2): fechas de trabajo | Pantalla | cliente | [011-create-goal-step2](011-create-goal-step2/) |
| PAN-012 | Crear meta: recomendación de IA (más de 12 h por día) | Pantalla | cliente | [012-ai-recommendation](012-ai-recommendation/) |
| PAN-013 | Crear meta: tipo de desglose | Pantalla | cliente | [013-create-goal-breakdown](013-create-goal-breakdown/) |
| PAN-014 | Desglose manual de submetas | Pantalla | cliente | [014-manual-breakdown](014-manual-breakdown/) |
| PAN-015 | Crear meta: resumen y guardar | Pantalla | cliente | [015-create-goal-summary](015-create-goal-summary/) |
| PAN-016 | Desglose por IA: espera, resultado y fallo | Pantalla | cliente | [016-ai-wait](016-ai-wait/) |
| PAN-017 | Editar meta | Pantalla | cliente | [017-edit-goal](017-edit-goal/) |
| PAN-018 | Detalle de submeta | Pantalla | cliente | [018-subgoal-detail](018-subgoal-detail/) |
| PAN-019 | Cargar evidencia (1.er y 2.º envío) | Pantalla | cliente | [019-upload-evidence](019-upload-evidence/) |
| PAN-020 | Estado de la evaluación y reintento | Pantalla | cliente | [020-evaluation-status](020-evaluation-status/) |
| PAN-021 | Resultado y puntaje de la submeta | Pantalla | cliente | [021-result](021-result/) |
| PAN-022 | Pomodoro | Pantalla | cliente | [022-pomodoro](022-pomodoro/) |
| PAN-023 | Perfil | Pantalla | cliente | [023-profile](023-profile/) |
| PAN-024 | Calendario de actividad: detalle y tabla | Pantalla | cliente | [024-activity-calendar](024-activity-calendar/) |
| PAN-025 | Logros | Pantalla | cliente | [025-achievements](025-achievements/) |
| PAN-026 | Ranking global | Pantalla | cliente | [026-ranking](026-ranking/) |
| PAN-027 | Preferencias de cuenta | Pantalla | cliente | [027-preferences](027-preferences/) |
| PAN-028 | Aviso de consentimiento de IA | Modal | cliente | [028-ai-notice](028-ai-notice/) |
| PAN-029 | Confirmar eliminación de meta | Modal | cliente | [029-confirm-delete-goal](029-confirm-delete-goal/) |
| PAN-030 | Panel de administración | Pantalla | soporte+ | [030-admin-panel](030-admin-panel/) |
| PAN-031 | Cuentas: listado | Pantalla | soporte+ | [031-accounts-list](031-accounts-list/) |
| PAN-032 | Cuenta: detalle | Pantalla | soporte+ | [032-account-detail](032-account-detail/) |
| PAN-033 | Cuentas: crear | Pantalla | moderador+ | [033-accounts-create](033-accounts-create/) |
| PAN-034 | Cuentas: editar | Pantalla | moderador+ | [034-accounts-edit](034-accounts-edit/) |
| PAN-035 | Bloquear o desbloquear cuenta | Modal | moderador+ | [035-block-account](035-block-account/) |
| PAN-036 | Cambiar rol de la cuenta | Modal | super | [036-change-role](036-change-role/) |
| PAN-037 | Cambiar nivel de acceso | Modal | super | [037-change-level](037-change-level/) |
| PAN-038 | Eliminar cuenta | Modal | super | [038-delete-account](038-delete-account/) |
| PAN-039 | Métricas de la aplicación | Pantalla | moderador+ | [039-app-metrics](039-app-metrics/) |
| PAN-040 | Métricas del uso del LLM | Pantalla | super | [040-llm-metrics](040-llm-metrics/) |
| PAN-041 | Evidencias: listado | Pantalla | soporte+ | [041-evidence-list](041-evidence-list/) |
| PAN-042 | Evidencia: detalle y archivo | Pantalla | soporte+ | [042-evidence-detail](042-evidence-detail/) |
| PAN-043 | Ranking de administración | Pantalla | soporte+ | [043-admin-ranking](043-admin-ranking/) |
| PAN-044 | Evaluaciones en Error persistente | Pantalla | moderador+ | [044-persistent-error](044-persistent-error/) |
| PAN-045 | Cierre administrativo: detalle de la submeta | Pantalla | moderador+ | [045-admin-closure](045-admin-closure/) |
| PAN-046 | Confirmar cierre administrativo | Modal | moderador+ | [046-confirm-admin-closure](046-confirm-admin-closure/) |
| PAN-047 | Sesión cerrada o expirada | Estado de sistema | todos | [047-session-expired](047-session-expired/) |
| PAN-048 | Error 403: sin permiso | Estado de sistema | todos | [048-error-403-age-confirmation](048-error-403-age-confirmation/) |
| PAN-049 | Error 404: no encontrado | Estado de sistema | todos | [049-error-404](049-error-404/) |
| PAN-050 | Error 409: conflicto | Estado de sistema | todos | [050-error-409](050-error-409/) |
| PAN-051 | Error 422: errores de validación (patrón) | Patrón transversal | todos | [051-error-422](051-error-422/) |
| PAN-052 | Error 429: demasiados intentos o solicitudes | Estado de sistema | todos | [052-error-429](052-error-429/) |
| PAN-053 | Error 5xx: fallo del servidor o servicio no disponible | Estado de sistema | todos | [053-error-5xx](053-error-5xx/) |
| PAN-054 | Sin conexión | Estado de sistema | todos | [054-offline](054-offline/) |
