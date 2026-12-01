# Seguridad de red, en foco

Explicador 3D de preventa de una topología Fortinet: un equipo protagonista que se
despieza, **las 16 líneas del BOM** con sus cantidades reales y seis etapas que cuentan cómo
el tráfico entra por el ISP, se inspecciona en el perímetro, baja al núcleo y llega al
puesto de trabajo.

La escena dibuja **30 unidades** repartidas en 13 nodos: 2 FortiGate, 2 FortiSwitch 1024E,
**4** 124G-FPOE, **6** 124F, **9** FortiAP 243K, **2** 231K, más ISP, Internet, FortiGuard,
FortiCloud y los puestos. Las suscripciones FortiCare, la óptica (34 SFP+SR y 8 DAC) y los
5 inyectores PoE no tienen volumen propio y se listan en el botón **Inventario BOM**.

Tema claro y editorial (papel cálido, tinta verde, acento naranja). Sin backend, sin
dependencias externas y sin build: se sirve tal cual desde GitHub Pages.

**Demo en vivo:** https://mrcastillof.github.io/seguridad-red-en-foco/

![Etapa 1 · La red, de un vistazo](capturas/etapa-01.png)

---

## Las seis etapas

| # | Etapa | Qué explica |
|---|---|---|
| 1 | La red, de un vistazo | Las cuatro zonas y el punto único de control |
| 2 | El perímetro en alta disponibilidad | Despiece del FortiGate 120G: puertos, reenvío, control y fuente |
| 3 | La decisión de ruta | Una decisión por sesión y el par de núcleo como camino alterno |
| 4 | Núcleo de fibra y acceso | Agregación 10G/100G y troncales hacia el acceso PoE y de 1G |
| 5 | Wi-Fi y usuarios | Once FortiAP Wi-Fi 7 y los puestos de la VLAN 10 |
| 6 | Lo que el mapa deja ver | Las cinco brechas declaradas (R1–R5) |

Además, el botón **Inventario BOM** abre la lista completa: 16 líneas con SKU, tipo,
cantidad y el lugar que ocupan en la demo (95 unidades en total).

## Fuentes

La demo se construyó **solo** con dos archivos de referencia del proyecto:

1. **BOM del proyecto** — 16 líneas: FortiGate 120G en bundle de 3 años, 2 FortiSwitch 1024E,
   4 FortiSwitch 124G-FPOE, 6 FortiSwitch 124F, 34 transceptores SFP+SR, 9 FortiAP 243K,
   2 FortiAP 231K, inyectores PoE y cables DAC, con sus suscripciones FortiCare.
2. **Diagrama de topología `.drawio`** — 4 zonas, 13 nodos, 13 enlaces y 5 riesgos declarados.

> **Trazabilidad.** Los dos archivos no venían adjuntos al prompt de construcción; se
> tomaron del proyecto local donde están registrados. Los originales **no se publican**
> aquí: contienen información del proyecto y del cliente. En este repositorio solo está la
> representación de la topología, sin nombres de cliente ni direcciones IP.

Todo dato que no está en esas fuentes se omitió. No hay métricas de desempeño, precios,
SLAs, certificaciones ni casos de uso inventados. Los textos de las etapas describen el
comportamiento del equipo en términos cualitativos.

## Estructura

```
.
├─ index.html          interfaz de la escena
├─ styles.css          sistema visual (tema claro editorial)
├─ theme.json          tema activo: lo que dibuja la escena
├─ theme/              tema fuente editable
├─ src/                motor: escena, kit de equipos, flujos, etiquetas, interfaz, inventario
├─ vendor/             three.js vendorizado (funciona sin internet)
├─ capturas/           capturas de las seis etapas y la tira de cuadros
├─ serve.mjs           servidor estático mínimo, sin dependencias
├─ README.md
└─ LICENSE             MIT
```

## Ejecutar en local

Requisitos: **Node.js 18 o superior**. No hay dependencias que instalar.

```bash
node serve.mjs
# abre http://127.0.0.1:5173/
```

Alternativas:

```bash
node serve.mjs --port 8080 --abrir   # otro puerto y abre el navegador
```

> La página hace `fetch("./theme.json")`, así que necesita servirse por HTTP: abrir
> `index.html` con doble clic (`file://`) no carga el tema en todos los navegadores.

Parámetros de URL:

| Parámetro | Efecto |
|---|---|
| `?etapa=3` | abre directamente en la etapa 3 |
| `?grabar=1` | oculta pistas y pie; deja el recorrido en pausa para grabar |
| — | el botón **Inventario BOM** abre las 16 líneas; se cierra con `Esc` |
| `?despiece=60` | fija la vista explosionada al 60 % |
| `?xray=1` | carga con la carcasa translúcida |

## Publicar en GitHub Pages

1. En GitHub entra a **Settings → Pages**.
2. En *Build and deployment* elige **Source: Deploy from a branch**.
3. Selecciona **Branch: `main`** y carpeta **`/ (root)`**. Guarda.
4. Espera el primer build (1–2 minutos). La URL queda:
   **https://mrcastillof.github.io/seguridad-red-en-foco/**

El archivo `.nojekyll` ya está incluido para que Pages no procese el sitio con Jekyll.

## Comandos git

```bash
git init -b main
git add .
git commit -m "Explicador 3D: seguridad de red en foco"

gh repo create seguridad-red-en-foco --public --source=. --remote=origin --push

# alternativa sin gh
git remote add origin https://github.com/MrCastilloF/seguridad-red-en-foco.git
git push -u origin main
```

## Verificación hecha

- **38/38** comprobaciones automáticas en navegador real a 1440, 768 y 390 px.
- Sin errores de consola, sin desbordamiento horizontal, canvas no vacío.
- **59,1 fps**, 271 draw calls y 43.432 triángulos (30 unidades en escena).
- Inventario cuadrado con el BOM: 16 líneas y **95 unidades**.
- Capturas de las seis etapas en `capturas/` (incluye `tira.png`).

## Límites

- Montaje ilustrativo: representa la topología de referencia, no la red real de un cliente.
- Sin logos de fabricante ni cifras de producto.
- La narración se graba aparte; este proyecto no genera audio.

## Créditos

Motor de escena construido con [Three.js](https://threejs.org/) (licencia MIT, incluida en
`vendor/LICENSE.three.txt`).
