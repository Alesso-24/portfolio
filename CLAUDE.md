# Contexto del proyecto: portafolio de Alessandro (Astro 7 + Tailwind 4)

Sitio: https://alesso-24.github.io/portfolio/ — se despliega por CI al hacer merge a `main` (GitHub Pages). Alessandro = usuario del sistema "jordi". Pronombres: they/them. Idioma de trabajo: español (ES es la fuente; EN va en `src/data/docs-en.ts`).

## Reglas de trabajo
- Rama nueva por cambio, PR, merge a `main` solo cuando Alessandro lo pida ("súbelo"); verificar CI y la página en vivo.
- Commits terminan con `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; PRs con `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
- Repo en CRLF: los scripts de edición normalizan `\r\n` y reescriben CRLF. Ejecutar scripts node con `node --input-type=module < script.mjs` desde la raíz (para resolver `sharp`).
- Verificar con `I18N_COLLECT=1 npm run build` (falla si falta una traducción) y `npx astro check`.

## Práctica "Creación de PCBs" (`/docs/produccion-electronica/practicas/primera-placa-kicad/`)
Pestañas: KiCad, mods, MonoFab, Multisim, Altium. Página: `src/pages/docs/produccion-electronica/practicas/primera-placa-kicad.astro`. Estado de la práctica: `completa` (`src/data/docs.ts`).

## Práctica 02 "Proyecto Kiro" (`/docs/produccion-electronica/practicas/proyecto-kiro/`)
Página: `src/pages/docs/produccion-electronica/practicas/proyecto-kiro.astro` (estado `en-progreso`, registrada en `src/data/docs.ts`; EN en `docs-en.ts`). Imágenes WebP en `public/images/docs/produccion-electronica/proyecto-kiro/` (copiadas de `Escritorio\Kiro\docs\img`). Fuente de verdad del proyecto: repo https://github.com/Alesso-24/Kiro (sitio con demos: https://alesso-24.github.io/Kiro/). La PCB es **Kiro v1** (serigrafía «Alux V1»); falta la carcasa. Al avanzar Kiro, actualizar esta página.
**2026-11-28:** la página tiene la sección `#bringup` (primer encendido y mediciones de la PCB; el LIS3DH no funciona), fotos y videos reales (`public/images/kiro/` y `public/images/kiro/video/`, videos H.264 SIN audio, HDR pasado a SDR), una foto anotada con `AnnotatedShot`, la sección `#pedido` (flujo del pedido a JLCPCB) y los gráficos `KiroFlow` (pasos), `KiroArquitectura` (diagrama de bloques, SVG con versión vertical para móvil) y `KiroTimeline` (intro y nacimiento), en `src/components/docs/`. Pendientes de la página reflejan la placa ya ensamblada. La hoja de ruta de `project/kiro.astro` también se actualizó. Fuente: `Kiro/docs/12-bringup-mediciones.md`.

**2026-11-29 (donde nos quedamos):** trabajo en curso de ciclos de sueño con noción del tiempo para Kiro (ver el primer bloque de `docs-source/produccion-electronica/CONTEXTO.md`). Al terminar, agregar la sección «Reloj y ciclos de sueño» a `proyecto-kiro.astro` y `project/kiro.astro` y actualizar la hoja de ruta. Regla permanente: documentar cada sesión aquí y en el repo de Kiro.

**2026-12-04 (donde nos quedamos):** sección `#placa2` «Segunda placa, paso a paso» agregada a `proyecto-kiro.astro` (ES/EN, 9 pasos, fotos macro en `public/images/kiro/placa2/`, originales clasificadas en `Kiro/fotos/2026-12-03-soldadura/`, que Alessandro debe confirmar). Pendientes de la página actualizados. En rama, **sin mergear/desplegar hasta que Alessandro revise y diga «súbelo»**. Falta: hoja de ruta de `project/kiro.astro`, y las fotos de `Kiro/docs/14-fotos-pendientes.md`.

**2026-12-07 (donde nos quedamos):** rama `docs/soldadura-y-kiro-correcciones` (sale de `docs/kiro-segunda-placa`, PR #105), todo en local, SIN commit ni despliegue. (1) Textos del acelerómetro corregidos en `proyecto-kiro.astro` y `project/kiro.astro`; agregadas las imágenes que no se mostraban y un video. (2) Nueva práctica 03 «Teoría de soldadura» (`teoria-soldadura.astro`, media en `public/images/soldadura/`), propuesta pendiente de que Alessandro la revise. Originales: `Downloads/OneDrive_1_7-12-2026.zip` y fotos pegadas en el chat. Al cierre: la página es una guía por pasos (herramientas, THT, SMD, aire caliente, revisar, corregir, galería «Así debe verse»); todas las herramientas son fotos propias salvo el alcohol («imagen de referencia»). Mediciones de Kiro con Hioki, soldadura con estaciones de la escuela y un Harden TS-053 de 30 W. Gusto de Alessandro: texto directo, sin frases tipo «lección real» o remates que suenen a IA. Faltan fotos de: pasos THT y SMD de cerca, soldaduras malas a propósito, estación de la escuela.

**2026-12-07 (noche, VIGENTE):** Kiro es UNA sola página: la de documentación `proyecto-kiro.astro`; `/project/kiro` solo redirige (la sección de abajo describe lo anterior). Componentes nuevos: `KiroVivo` (ojos en vivo y cifras) y `Kiro3D` (vista 3D en CSS armada con Gerbers y Pick & Place; si Alessandro exporta STEP, se puede reemplazar). Descargas en `public/downloads/kiro/` (gerbers, Altium, BOM corregido, posiciones, firmware): regenerarlas si cambia el diseño o el firmware. La PCB mide 40 × 45.5 mm (no 55). Aire caliente 300 °C. Todo en local en la rama `docs/soldadura-y-kiro-correcciones`, sin commit: falta «súbelo».

**3D (2026-12-07, tarde-noche):** motor único `src/scripts/kiro3d.ts` (Three.js): visor de la placa y armado por etapas con los STL reales (`public/downloads/kiro/kiro-carcasa-*.stl`, originales «Tapa Tamagochi.STL» = tapa y «… - copia.STL» = base). Orientación de la carcasa: pestaña de pantalla ARRIBA, botones arriba a los lados (azul izquierda, verde derecha), USB-C abajo. Batería modelada 6 × 20 × 35 mm (hueco 20.4 × 37.8). `?k3=0..100` fija el avance para capturas.

**2026-12-07 (CIERRE, VIGENTE):** todo lo anterior de hoy quedó publicado tras la auditoría final (4 agentes); las notas de arriba que dicen «sin commit / sin desplegar» ya no aplican. Pendiente: imprimir la carcasa y validar ajuste (USB-C, batería, botones); STEP y librerías desde Altium; fotos de pasos THT/SMD y soldaduras malas; índice de Kiro muy largo (plegar mediciones).

**2026-12-08 (VIGENTE):** a petición de Alessandro la página presenta Kiro como TERMINADO: estado «Completa» (también Teoría de soldadura), sin «En qué va» ni trabajo futuro, portada «Proyecto terminado». La falla de J1 aparece como resuelta repasando la unión (indicación suya; el repo Kiro no tiene esa medición). No volver a agregar pendientes a la página. Publicado el 2026-12-08 con dependencias al día (npm audit: 0), README, sitemap y llms.txt actualizados.

**2026-12-08 (después, VIGENTE):** a petición de Alessandro la página documenta UNA sola placa: se fusionaron los dos armados en `#armado` (antes de `#bringup`) y las fotos pasaron a `public/images/kiro/armado/`. No volver a hablar de dos placas en la página (el repo Kiro conserva el registro real).

**2026-12-09 (CIERRE DEL SEMESTRE, VIGENTE):** todo publicado y en `main`. Después de lo anterior: la página documenta UNA placa (`#armado`), botón «Ver en GitHub» arriba, etiquetas de pasos arregladas (KiroVivo usa clases `kvivo-*`; no reutilizar `kv-*`, son de KiroFlow). Dependencias al día (npm audit 0). Si se retoma: carcasa impresa sin probar, STEP y librerías de Altium, fotos THT/SMD. El repo Kiro conserva el registro real de dos placas.

## Kiro en el sitio (portada + página de proyecto)
- Portada: `src/components/sections/KiroTeaser.astro` (banner oscuro «Proyecto terminado», id `#kiro`, tras Work), enlaza a la página de documentación. `src/pages/project/kiro.astro` solo redirige.
- Ojos en vivo: `src/components/ui/KiroEyes.astro` = iframe del MOTOR REAL (`public/kiro/lab/kiro_embed.html`, generado con `Kiro/herramientas/make_embed.py` desde `kiro_v4.html`; controlado por postMessage: expr/auto/mouse). Si cambia kiro_v4, regenerar y copiar ambos html a `public/kiro/lab/`.
- Estudio real embebido (iframe a ancho amplio, carga solo, ancla `#estudio`): `public/kiro/lab/kiro_v4.html` (copia de `Kiro/estudio`). Por eso `frame-src` de la CSP en `Base.astro` incluye `'self'`.
- Imágenes en `public/images/kiro/`.

## Pestaña Altium — estado (2026-11-14): PUBLICADA sin etiqueta de borrador (15 secciones)
- Datos: `src/data/altium-flow.ts` (sistema Flow, renderizado por `Flow.astro`; tipos en `flow-types.ts`; EN en `ALTIUM_EN` vía `L(es,en)`).
- Helpers: `S(file,[w,h],[altEs,altEn],[capEs,capEn],boxes,wide)`, `shots(layout,...)`, `ph` (placeholder de captura), `pend` (aviso de pendiente), `note`, `important`, `callout`, `table`, `step`. Caja: `[x,y,w,h,[labEs,labEn],pos]` en píxeles de la imagen original; se miden con rejilla y se verifican con render de prueba.
- Imágenes: PNG originales en `docs-source/produccion-electronica/practicas/01-primera-placa/10-altium/<carpeta>/` → WebP q88 en `public/images/docs/produccion-electronica/practicas/01-primera-placa/10-altium/<carpeta>/` → `node scripts/gen-image-sizes.mjs` (regenera `src/data/image-sizes.json`).
- Contexto detallado por tanda: `docs-source/.../10-altium/ACTUALIZACION-CONTEXTO.md`. Lista de capturas que faltan: `docs-source/.../10-altium/CAPTURAS-PENDIENTES.md`.

### Hecho (secciones 1-13, con capturas reales 1-124)
1 Proyecto · 2 Esquemático · 3 Componentes · 4 Conexiones · 5 Esquemático completo · 6 DRC del esquemático · 7 Archivo PCB (Update Schematics / Import Changes / ECO) · 8 Reglas de JLCPCB (.RUL, Replace all) · 9 Origen y forma de la placa (círculo r=27.5 mm, Mechanical 1, Define Board Shape) · 10 Colocar (atajos) · 11 Rutear (manual, vías, autoruteo Situs, 3D) · 12 DRC de la PCB (0 warnings, 22 violaciones estéticas) · 13 Texto en serigrafía (Place → String, Top Overlay).
Se quitó el paso de Polygon Pour (no se usó; recuperable). Imágenes duplicadas no publicadas: 85, 105, 110, 123. Números que nunca llegaron: 18-20, 75-77, 86, 88-89, 95, 97-98, 121.

### Falta (verificar/mejorar; la guía ya se publica completa)
- **Gerbers y NC Drill (sección 14) — lo más importante:** hoy son pasos de referencia (File → Fabrication Outputs → Gerber Files / NC Drill Files; capas de cobre, máscara, serigrafía y Mechanical 1) **sin capturas y sin confirmar con la placa real de Alessandro** (unidades, formato, nombres exactos en AD26, cómo crear el .zip). Falta documentar con capturas cómo los saca.
- **JLCPCB (sección 15):** pasos de referencia sin capturas (subida del .zip, vista previa, parámetros); verificar con el sitio vigente. Ensamble SMT (BOM + pick-and-place) no cubierto.
- **Logo** (sección 13): pasos de referencia sin capturas. Alessandro quiere el logo de la Ibero: BMP 1 bit en `C:\Users\jordi\Downloads\ibero_puebla_silk.bmp` (1838x786). Su Altium es AD26 y no trae `PCBLogoCreator.pas`; opciones: descargar el script oficial o vectorizar (Inkscape→DXF→Import). Falta que elija método, PCB y ancho en mm.
- **Layer Stack Manager** (sección 9): captura. Cómo corregir cada mensaje del DRC del esquemático; lado en que aparecen las huellas tras importar; botones restantes de Situs y botones 8-11 de la barra (nombres exactos); botón de descarga del `.RUL` de JLCPCB (sin fuente oficial).
- Verificar con JLCPCB vigente: vía taladro 0.3 / pad 0.6 mm, holguras y tablas de atajos.

## Otros pendientes del sitio
MonoFab: "errores de continuidad" que Alessandro indicará · Multisim: solo visible lo que tiene capturas; circuitos de clase ocultos, ver `docs-source/produccion-electronica/MULTISIM-PENDIENTE.md` · el Objetivo ya menciona Multisim/Altium · práctica marcada `completa` · revisión visual de Alessandro en su navegador.
