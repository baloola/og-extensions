# @openglobus/ext-selection

Selection for [OpenGlobus](https://github.com/openglobus/openglobus): a button in the top right corner, draws a rectangle on the ground and gives its extent `[minLon, minLat, maxLon, maxLat]`.

```sh
npm install @openglobus/ext-selection
```

```js
import selection from "@openglobus/ext-selection";

const globe = new Globe({ target: "map", extensions: [selection] });

globe.extensions.get("og.selection").exports.onSelect = (extent) => console.log(extent);

await globe.extensions.remove("og.selection");
```

Or at runtime:

```js
const { exports } = await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-selection@1.0.0/dist/index.js");
exports.onSelect = (extent) => console.log(extent);
```

The control can be used without the extension:

```js
import { Selection } from "@openglobus/ext-selection";

globe.planet.addControl(new Selection({ autoSelectionHide: true, onSelect: (extent) => console.log(extent) }));
```
