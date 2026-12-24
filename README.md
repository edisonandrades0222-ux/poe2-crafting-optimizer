# PoE 2 Crafting Optimizer

Planificador de crafteo para Path of Exile 2 1.0.1 (liga Conquerors of Wraeclast).

**Abrir la app:** https://edisonandrades0222-ux.github.io/poe2-crafting-optimizer/

1. En el juego, con el cliente en inglés, pon el cursor sobre el objeto y pulsa Ctrl+Alt+C.
2. Pégalo en la app y elige los mods y el tier mínimo que quieres.
3. La app indica el siguiente paso más barato, su probabilidad y el coste esperado.

## Modo bot

«Abrir modo bot» saca una ventana flotante (Chrome o Edge) con el paso siguiente y qué hacer según lo que salga. Tras una tirada, copia el objeto con Ctrl+Alt+C y pulsa «Leer objeto copiado».

Solo aconseja: no mueve el ratón, no pulsa teclas ni toca el juego, y lee el portapapeles una vez por cada clic o pegado. Así sigue la [política de GGG](https://www.pathofexile.com/developer/docs#policy), que prohíbe automatizar acciones. No aceptes cambios que rompan esa regla.

## Estructura

- `site/`: la app, sin paso de compilación. `engine.js` tiene las reglas, el solver y el simulador; `item.js` lee el texto del juego; `worker.js` calcula en segundo plano; `data.json` guarda mods, bases y precios de respaldo.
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
