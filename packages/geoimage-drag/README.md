# @openglobus/ext-geoimage-drag

For [OpenGlobus](https://github.com/openglobus/openglobus): a button in the top right corner, lets drag the corners of geo image layers (`GeoImage`, `GeoVideo`, `GeoTexture2d`) on the globe.

```sh
npm install @openglobus/ext-geoimage-drag
```

```js
import geoImageDrag from "@openglobus/ext-geoimage-drag";

const globe = new Globe({ target: "map", extensions: [geoImageDrag] });

await globe.extensions.remove("og.geoimage-drag");
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-geoimage-drag@1.0.0/dist/index.js");
```

The control can be used without the extension:

```js
import { GeoImageDragControl } from "@openglobus/ext-geoimage-drag";

globe.planet.addControl(new GeoImageDragControl());
```
