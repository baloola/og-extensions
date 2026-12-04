# OpenGlobus official extensions

Extensions maintained by the OpenGlobus team. Each package in `packages/` is a separate npm package `@openglobus/ext-<name>` with its own version.

| Package | Description |
|---|---|
| [@openglobus/ext-hello](packages/hello) | Hello world |
| [@openglobus/ext-ruler](packages/ruler) | Measures distances and heights on the ground |
| [@openglobus/ext-drawing](packages/drawing) | Draws polygons and lines on the ground |
| [@openglobus/ext-selection](packages/selection) | Draws a rectangle on the ground and gives its extent |
| [@openglobus/ext-geoimage-drag](packages/geoimage-drag) | Drag the corners of geo image layers on the globe |
| [@openglobus/ext-elevation-profile](packages/elevation-profile) | Elevation profile of a track over the terrain |
| [@openglobus/ext-drag-and-drop](packages/drag-and-drop) | Adds models, images and GeoTIFF files dropped on the globe |
| [@openglobus/ext-entity-editor](packages/entity-editor) | Entity editor with the gizmo, entity tree and 3D object manager |

All extensions, official and community, are listed in [openglobus/extensions-catalog](https://github.com/openglobus/extensions-catalog).

## Development

```sh
npm install
npm run build
```

## Release

Set the version in `packages/<name>/package.json`, then create a GitHub release with the tag `<name>@<version>`, e.g. `hello@1.0.0`. The release workflow publishes that package to npm.
