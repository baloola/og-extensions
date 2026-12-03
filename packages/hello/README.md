# @openglobus/ext-hello

Hello world [OpenGlobus](https://github.com/openglobus/openglobus) extension: it shows an alert when it's added and removed.

```sh
npm install @openglobus/ext-hello
```

```js
import hello from "@openglobus/ext-hello";

const globe = new Globe({ target: "map", extensions: [hello] });

await globe.extensions.remove("og.hello");
```

Or at runtime:

```js
await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-hello@1.0.0/dist/index.js");
```
