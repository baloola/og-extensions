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
| [@openglobus/ext-entity-editor](packages/entity-editor) | Entity editor with the gizmo and 3D object manager |
| [@openglobus/ext-entity-tree](packages/entity-tree) | Tree of entities, selects them in the entity editor |
| [@openglobus/ext-lighting](packages/lighting) | Dialog with the sun, atmosphere, tone mapping and layer lighting settings |
| [@openglobus/ext-atmosphere-config](packages/atmosphere-config) | Dialog with the atmosphere scattering parameters |
| [@openglobus/ext-visible-extent](packages/visible-extent) | Draws a layer only inside the given extent, clipped in the segment shader |
| [@openglobus/ext-geozarr](packages/geozarr) | GeoZarr datacube layer, Zarr v2 and v3, with the GeoTIFF layer rendering options |
| [@openglobus/ext-my-location](packages/my-location) | Centers the map on the current position of the device |

All extensions, official and community, are listed in [openglobus/extensions-catalog](https://github.com/openglobus/extensions-catalog).

## Development

```sh
npm install
npm run build
```

### Lazy loading

**Why.** Everything an extension imports at the top of a file is downloaded when the application starts, even if the user never needs it. Drag and drop used to bring the whole GeoTIFF code this way, about 500 KB, even if nobody dropped a GeoTIFF. With lazy loading this code is downloaded on the first dropped GeoTIFF, and the application starts faster.

Use it for heavy code that is needed only after some user action. A small extension doesn't need it.

**How**, by the example of [drag-and-drop](packages/drag-and-drop):

1. Put the heavy imports into a separate file, `src/geoTiff.ts`:

    ```ts
    export { GeoTIFFLayer, GeoTiffTerrain } from "@openglobus/og";
    ```

2. Import this file where the code is needed, not at the top:

    ```ts
    import type { GeoTIFFLayer } from "@openglobus/og"; // a type adds nothing to the bundle

    async function createLayer(file: File): Promise<GeoTIFFLayer> {
        const { GeoTIFFLayer } = await import("./geoTiff");
        return new GeoTIFFLayer(file.name, { src: file });
    }
    ```

    Don't write `await import("@openglobus/og")`: the application already has this module at the start, so nothing is split off.

3. Add the `module` line to `exports` in `package.json`, before `import`. It turns on the lazy build. Export `./dist/index.js` too: a bundler takes the `module` file by the package name, so the one-file version needs its own path:

    ```json
    "exports": {
        ".": {
            "types": "./dist/index.d.ts",
            "module": "./dist/lazy/index.js",
            "import": "./dist/index.js"
        },
        "./dist/index.js": "./dist/index.js"
    }
    ```

The build then makes two versions of the extension:

| File | Used by |
|---|---|
| `dist/lazy/index.js` and the files next to it | Applications built with a bundler. Vite and Rollup load the heavy code when needed, if nothing else in the application imports it statically |
| `dist/index.js` | `globe.extensions.load(url)`. It takes only one file, so everything is inside |

The control can be removed while the code is loading, so check it after `await import()`: `if (!this.renderer) return;`

If the code is not loaded because of the network, don't load it again: show a warning that asks to reload the page.

## Release

Set the version in `packages/<name>/package.json` and push to `main`. The release workflow publishes every package whose version is not on npm yet and creates a GitHub release `<name>@<version>`, e.g. `hello@1.0.1`. A version with a prerelease part, e.g. `1.1.0-rc.1`, is published with the `next` tag.
