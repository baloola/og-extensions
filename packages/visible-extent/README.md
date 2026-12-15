# @openglobus/ext-visible-extent

Draws a layer of [OpenGlobus](https://github.com/openglobus/openglobus) only inside the given extent. The segment shader hides the layer outside the extent, picking included; the layer loads its tiles as before.

Needs `@openglobus/og` 1.0.0-rc.54 or newer.

```sh
npm install @openglobus/ext-visible-extent
```

```js
import visibleExtent from "@openglobus/ext-visible-extent";

const sat = new Bing(null, { isBaseLayer: false, properties: { visibleExtent: [[5, 45], [15, 55]] } });

const globe = new Globe({ target: "map", layers: [osm, sat], extensions: [visibleExtent] });

sat.properties.visibleExtent = null; // the whole layer again
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-visible-extent/dist/index.js");
```

`properties.visibleExtent` is an `Extent` or `[[west, south], [east, north]]` in degrees, it may cross the antimeridian, for example from 170 to 190 longitude. Layers on cube planets are not clipped.

The extension only hides what the layer has loaded. A layer with `extent` loads tiles only for the segments it touches, so keep `visibleExtent` inside `extent`: outside it the edge follows the tiles.

## How it works

On activation the extension switches the programs `segment_screen_wl_forward`, `segment_screen_deferred` and `segment_colorPicking` to new ones: the same openglobus fragment shaders with each `layerOpacityArr[i]` and `pickingColorArr[i]` multiplied by the mask of the layer extent from `uniform vec4 visibleExtentArr[SLICE_SIZE]`. `Slice.append` and `Slice.uniforms` are wrapped to fill and upload `visibleExtentArr`. Removing the extension switches the programs back.

The planet puts its own forward program back when the atmosphere is switched on or off or its parameters change, then the overlays are not clipped until the extension is loaded again.
