# @openglobus/ext-drag-and-drop

Drag and drop for [OpenGlobus](https://github.com/openglobus/openglobus): files dropped on the globe are added to it.

- glb, gltf and obj models (with the mtl file dropped together) and images are placed at the drop point;
- GeoTIFF rasters are placed by their georeference; a GeoTIFF that may hold heights asks whether to add it as a terrain or as a layer.

```sh
npm install @openglobus/ext-drag-and-drop
```

```js
import dragAndDrop from "@openglobus/ext-drag-and-drop";

const globe = new Globe({ target: "map", extensions: [dragAndDrop] });

await globe.extensions.remove("og.drag-and-drop");
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-drag-and-drop@1.0.0/dist/index.js");
```

The control can be used without the extension, a dropped model is selected in the given entity editor:

```js
import { DragAndDrop } from "@openglobus/ext-drag-and-drop";

globe.planet.addControl(new DragAndDrop({ entityEditor }));
```

The control adds its styles to the page itself, the og.css of openglobus is still needed.
