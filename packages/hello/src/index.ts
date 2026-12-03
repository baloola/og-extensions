import { defineExtension, version } from "@openglobus/og";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export default defineExtension({
    id: "og.hello",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",

    activate() {
        alert(`Hello, world! og ${version}`);
    },

    deactivate() {
        alert("Goodbye, world!");
    }
});
