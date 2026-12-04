# @openglobus/ext-atmosphere-config

Atmosphere settings for [OpenGlobus](https://github.com/openglobus/openglobus): a button in the top left corner opens a dialog with the atmosphere scattering parameters and the aerial perspective.

```sh
npm install @openglobus/ext-atmosphere-config
```

```js
import atmosphereConfig from "@openglobus/ext-atmosphere-config";

const globe = new Globe({ target: "map", extensions: [atmosphereConfig] });

await globe.extensions.remove("og.atmosphere-config");
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-atmosphere-config@1.0.0/dist/index.js");
```

The control can be used without the extension:

```js
import { AtmosphereConfig } from "@openglobus/ext-atmosphere-config";

globe.planet.addControl(new AtmosphereConfig());
```

The control adds its styles to the page itself, the og.css of openglobus is still needed.
