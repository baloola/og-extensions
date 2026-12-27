# @openglobus/ext-my-location

My location button for [OpenGlobus](https://github.com/openglobus/openglobus): a click requests the current position of the device and centers the map on it.

```sh
npm install @openglobus/ext-my-location
```

```js
import myLocation from "@openglobus/ext-my-location";

const globe = new Globe({ target: "map", extensions: [myLocation] });

await globe.extensions.remove("og.my-location");
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-my-location@1.0.0/dist/index.js");
```

The control can be used without the extension, with its own options:

```js
import { MyLocation } from "@openglobus/ext-my-location";

globe.planet.addControl(new MyLocation({ maxAltitude: 2000 }));
```

| Option | Default | Description |
|---|---|---|
| `maxAltitude` | `5000` | Maximal camera altitude over the terrain, in meters. A camera that is already lower keeps its altitude |
| `positionOptions` | `{ enableHighAccuracy: true, timeout: 10000 }` | Options of the browser [getCurrentPosition](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition) |

`locate()` does the same as a click on the button.

## Notes

- Browsers provide the position only to secure pages: https or localhost.
- Without GPS the accuracy can be several kilometers. Then the camera goes higher than `maxAltitude`, to show the whole area where the device can be.
- If the position is not available, the button turns red and shows the reason.
- The control adds its styles to the page itself, the og.css of openglobus is still needed.
