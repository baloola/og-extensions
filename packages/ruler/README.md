# @openglobus/ext-ruler

Ruler for [OpenGlobus](https://github.com/openglobus/openglobus): a button in the top right corner, measures distances and heights on the ground.

```sh
npm install @openglobus/ext-ruler
```

```js
import ruler from "@openglobus/ext-ruler";

const globe = new Globe({ target: "map", extensions: [ruler] });

await globe.extensions.remove("og.ruler");
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-ruler@1.0.0/dist/index.js");
```

The control classes can be used without the extension:

```js
import { RulerSwitcher } from "@openglobus/ext-ruler";

globe.planet.addControl(new RulerSwitcher({ ignoreTerrain: true }));
```
