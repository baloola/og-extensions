# OpenGlobus official extensions

Extensions maintained by the OpenGlobus team. Each package in `packages/` is a separate npm package `@openglobus/ext-<name>` with its own version.

| Package | Description |
|---|---|
| [@openglobus/ext-hello](packages/hello) | Hello world |

All extensions, official and community, are listed in [openglobus/extensions-catalog](https://github.com/openglobus/extensions-catalog).

## Development

```sh
npm install
npm run build
```

## Release

Set the version in `packages/<name>/package.json`, then create a GitHub release with the tag `<name>@<version>`, e.g. `hello@1.0.0`. The release workflow publishes that package to npm.
