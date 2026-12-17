# Aves de Chile

Guía web para explorar las aves de Chile región por región, de norte a sur.

## Qué ofrece

- **Recorrido de norte a sur.** Un menú fijo lista "Todo Chile" y las 16 regiones ordenadas por latitud, con la cantidad de especies de cada una.
- **Color por zona.** Norte Grande, Norte Chico, Centro, Sur y Austral tienen su propia paleta, en tema claro y oscuro. El selector de tema (claro, oscuro o el del sistema) está al pie del menú.
- **Fotos completas.** Las aves se muestran en filas justificadas: cada foto conserva su forma y ninguna se recorta.
- **Búsqueda y orden.** Se puede buscar por nombre en español, en inglés o científico y ordenar por nombre. Las aves se cargan de a 24 con el botón "Ver más".
- **Ficha de cada ave:**
  - foto y nombres;
  - reproductor de audio propio;
  - estado de conservación;
  - dónde vive y un dato curioso;
  - las regiones donde vive, sobre una franja de norte a sur;
  - galería de fotos.
- **Enlaces que se pueden compartir.** La región, la búsqueda, el orden y el ave abierta quedan en la URL. Los botones atrás y adelante del navegador recuperan cada vista.

## Pantallas

| Ancho | Comportamiento |
| --- | --- |
| Escritorio (desde 1024 px) | Menú lateral fijo; la ficha se abre en un panel lateral. |
| Tableta y teléfono (bajo 1024 px) | Barra superior con la región actual y un botón "Cambiar" que abre la lista de regiones desde abajo. En el teléfono, la ficha ocupa toda la pantalla y muestra la foto completa. |

Se puede usar con teclado, mouse o pantalla táctil, y respeta la preferencia de movimiento reducido.

## Tecnologías

- React 18 y Vite 5
- Mantine 7 y CSS Modules
- Tipografías Barlow y Barlow Condensed (Fontsource)
- Tabler Icons
- Node.js 24 y pnpm 11.12.0

## Estructura

```text
src/
  app/        Aplicación, proveedores, estado en la URL y color de zona
  features/
    regions/  Catálogo de regiones, menú y portada de cada región
    birds/    Listado, búsqueda, tarjetas, ficha, audio y galería
  shared/     Componentes y utilidades comunes
  styles/     Tokens de diseño y estilos globales
test/         Pruebas con node --test
scripts/      Validación de los datos regionales
```

## Uso local

Requisitos: Node.js 24 y pnpm 11.12.0.

```bash
pnpm install
pnpm dev
```

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm test` | Pruebas unitarias |
| `pnpm lint` | ESLint |
| `pnpm validate:data` | Revisa que las 216 aves estén asignadas a las 16 regiones |
| `pnpm build` | Compilación de producción |
| `pnpm build:fixture` | Compilación con datos locales, sin depender de la API |
| `pnpm check` | Lint, pruebas, validación y compilación |

## Datos y créditos

- La lista y las fichas de las aves vienen de la [Aves de Chile API](https://aves.ninjas.cl/).
- Las fotografías y los registros sonoros de las aves pertenecen a sus autores.
- La asignación de aves a regiones está en `src/features/regions/data/`.

## Licencia

El código está bajo licencia MIT (ver `LICENSE`). La licencia no cubre las fotos, los audios ni los datos de terceros.
