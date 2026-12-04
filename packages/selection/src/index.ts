import { defineExtension } from "@openglobus/og";
import { Selection } from "./Selection";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./SelectionScene";
export * from "./Selection";

/**
 * Selection button in the top right corner, draws a rectangle on the ground and gives its extent.
 * Exports the Selection control.
 * @example
 * import selection from "@openglobus/ext-selection";
 *
 * const globe = new Globe({ target: "map", extensions: [selection] });
 * globe.extensions.get("og.selection").exports.onSelect = (extent) => console.log(extent);
 */
export default defineExtension<Selection>({
    id: "og.selection",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        if (!host.globe) {
            throw new Error("og.selection needs a Globe");
        }
        const selection = new Selection();
        host.globe.planet.addControl(selection);
        return selection;
    },
    deactivate(host) {
        host.get<Selection>("og.selection")?.exports?.remove();
    }
});
