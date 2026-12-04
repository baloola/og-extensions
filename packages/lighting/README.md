# @openglobus/ext-lighting

Lighting settings for [OpenGlobus](https://github.com/openglobus/openglobus): a button in the top left corner opens a dialog with the sun, atmosphere and sky switches, gamma, exposure, tone mapping and the lighting of each layer.

```sh
npm install @openglobus/ext-lighting
```

```js
import lighting from "@openglobus/ext-lighting";

const globe = new Globe({ target: "map", extensions: [lighting] });

await globe.extensions.remove("og.lighting");
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-lighting@1.0.0/dist/index.js");
```

The control can be used without the extension:

```js
import { Lighting } from "@openglobus/ext-lighting";

globe.planet.addControl(new Lighting());
```

The control adds its styles to the page itself, the og.css of openglobus is still needed.
