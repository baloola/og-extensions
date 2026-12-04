# @openglobus/ext-entity-editor

Entity editor for [OpenGlobus](https://github.com/openglobus/openglobus): a click on the globe selects an entity, the gizmo moves and rotates it, a dialog edits its properties.

```sh
npm install @openglobus/ext-entity-editor
```

```js
import entityEditor from "@openglobus/ext-entity-editor";

const globe = new Globe({ target: "map", extensions: [entityEditor] });

await globe.extensions.remove("og.entity-editor");
```

A renderer without a globe takes it too: `new Renderer("frame", { extensions: [entityEditor] })`.

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-entity-editor@1.0.0/dist/index.js");
```

The package also has the entity tree and the 3D object manager, they are added as controls:

```js
import { EntityEditor, EntityTree, Object3dManager } from "@openglobus/ext-entity-editor";

const editor = new EntityEditor();
globe.planet.addControls([editor, new EntityTree({ entityEditor: editor })]);
globe.planet.addControl(new Object3dManager({ layer, collection }));
```

The controls add their styles to the page themselves, the og.css of openglobus is still needed.
