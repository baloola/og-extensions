# @openglobus/ext-elevation-profile

Elevation profile for [OpenGlobus](https://github.com/openglobus/openglobus): a button in the top left corner opens a dialog with the profile of a track drawn on the globe over the terrain.

```sh
npm install @openglobus/ext-elevation-profile
```

```js
import elevationProfile from "@openglobus/ext-elevation-profile";

const globe = new Globe({ target: "map", extensions: [elevationProfile] });

await globe.extensions.remove("og.elevation-profile");
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-elevation-profile@1.0.0/dist/index.js");
```

The control can be used without the extension:

```js
import { ElevationProfileControl } from "@openglobus/ext-elevation-profile";

globe.planet.addControl(new ElevationProfileControl());
```

The control adds its styles to the page itself, the og.css of openglobus is still needed.
