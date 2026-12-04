# @openglobus/ext-visible-extent

Draws a layer of [OpenGlobus](https://github.com/openglobus/openglobus) only inside the given extent. The segment shader hides the layer outside the extent, picking included; the layer loads its tiles as before.

Needs `@openglobus/og` 1.0.0-rc.52 or newer.

```sh
npm install @openglobus/ext-visible-extent
```

```js
import { Extent, LonLat } from "@openglobus/og";
import visibleExtent from "@openglobus/ext-visible-extent";

const globe = new Globe({ target: "map", layers: [osm, sat], extensions: [visibleExtent] });

const clip = globe.extensions.get("og.visible-extent").exports;
clip.set(sat, new Extent(new LonLat(5, 45), new LonLat(15, 55)));
clip.set(sat, null); // the whole layer again
```

Or at runtime:

```js
const { exports: clip } = await globe.extensions.load(
    "https://cdn.jsdelivr.net/npm/@openglobus/ext-visible-extent/dist/index.js"
);
```

The extent is in degrees and may cross the antimeridian, for example from 170 to 190 longitude. Layers on cube planets are not clipped.

## How it works

On activation the extension switches the programs `segment_screen_wl_forward`, `segment_screen_deferred` and `segment_colorPicking` to new ones: the same openglobus fragment shaders with each `layerOpacityArr[i]` and `pickingColorArr[i]` multiplied by the mask of the layer extent from `uniform vec4 visibleExtentArr[SLICE_SIZE]`. `Slice.append` and `Slice.uniforms` are wrapped to fill and upload `visibleExtentArr`. Removing the extension switches the programs back.

The planet puts its own forward program back when the atmosphere is switched on or off or its parameters change, then the overlays are not clipped until the extension is loaded again.
