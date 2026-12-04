# @openglobus/ext-drawing

Drawing for [OpenGlobus](https://github.com/openglobus/openglobus): buttons in the top right corner, draw polygons and lines on the ground.

```sh
npm install @openglobus/ext-drawing
```

```js
import drawing from "@openglobus/ext-drawing";

const globe = new Globe({ target: "map", extensions: [drawing] });

await globe.extensions.remove("og.drawing");
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-drawing@1.0.0/dist/index.js");
```

The controls can be used without the extension:

```js
import { DrawingSwitcher } from "@openglobus/ext-drawing";

globe.planet.addControl(new DrawingSwitcher({ outlineStyle: { color: "yellow" } }));
```
