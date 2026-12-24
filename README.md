# PoE 2 Crafting Optimizer

Planificador de crafteo para Path of Exile 2 1.0.1 (liga Conquerors of Wraeclast).

**Abrir la app:** https://edisonandrades0222-ux.github.io/poe2-crafting-optimizer/

Pensada para quien empieza en PoE 2, en tres pasos:

1. **Pieza:** elige qué quieres craftear.
2. **Objetivo:** elige un estilo y cuánto quieres gastar.
3. **Craftear:** la app dice qué orbe usar. Toca lo que te salió y aparece el paso siguiente.

También lee objetos copiados del juego con Ctrl+Alt+C (cliente en inglés). «Avanzado» tiene precios, costes en detalle y todas las opciones.

## Ventana flotante

«Abrir ventana flotante» (Chrome o Edge) deja los pasos sobre el juego.

Solo aconseja: no mueve el ratón, no pulsa teclas ni toca el juego, y lee el portapapeles una vez por cada clic o pegado. Así sigue la [política de GGG](https://www.pathofexile.com/developer/docs#policy), que prohíbe automatizar acciones. No aceptes cambios que rompan esa regla.

## Estructura

- `site/`: la app, sin paso de compilación. `engine.js` tiene las reglas, el solver y el simulador; `item.js` lee el texto del juego; `worker.js` calcula en segundo plano; `app.js` dibuja la interfaz; `es.js` traduce los mods; `data.json` guarda mods, bases y precios de respaldo.
- `tools/test.js`: pruebas (`node tools/test.js`).
- `tools/precios.mjs`: descarga los precios de la liga.
- `tools/build.py`: regenera `data.json` tras un parche.
- `.github/workflows/publicar.yml`: prueba y publica cada cambio, y renueva los precios cada 6 horas.

Para verla en local: `python3 -m http.server -d site` y abre http://localhost:8000.

## Límites

Los pesos de los mods son estimaciones de la comunidad; GGG no los publica. No cubre joyas, frascos, tablillas, Whittling, Fracturing Orb, Bloodvials, runas, calidad ni corrupción.

## Créditos y licencia

Datos de [POE2_HTC](https://github.com/Dboire9/POE2_HTC) (AGPL-3.0), [Path of Building PoE2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2), poe2db y poe.ninja; precios a través de [poe2-craft-assistant-prices](https://www.npmjs.com/package/poe2-craft-assistant-prices). Este proyecto se publica bajo AGPL-3.0 (ver `LICENSE`).

Herramienta de fans, sin relación con Grinding Gear Games.
