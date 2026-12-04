import * as og from "@openglobus/og";
import { defineExtension } from "@openglobus/og";
import { patchSlice, type SliceClass } from "./visibleExtent";
import { switchPrograms } from "./shader";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export { patchSlice } from "./visibleExtent";
export { addVisibleExtent, switchPrograms } from "./shader";

const restores = new WeakMap<object, () => void>();

/**
 * A layer with properties.visibleExtent is drawn only inside that extent, picking included.
 * The layer stays loaded as it is, the segment shader hides it outside the extent.
 * @example
 * await globe.extensions.load("https://cdn.jsdelivr.net/npm/@openglobus/ext-visible-extent/dist/index.js");
 *
 * globe.planet.addLayer(new XYZ("osm", { url, properties: { visibleExtent: [[5, 45], [15, 55]] } }));
 */
export default defineExtension({
    id: "og.visible-extent",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        const Slice = (og as unknown as { Slice?: SliceClass }).Slice;

        if (!Slice?.prototype.uniforms) {
            throw new Error("og.visible-extent needs @openglobus/og 1.0.0-rc.52 or newer");
        }

        if (!host.globe) {
            throw new Error("og.visible-extent needs a Globe");
        }

        patchSlice(Slice);

        restores.set(host.renderer, switchPrograms(host.renderer.handler));
    },
    deactivate(host) {
        restores.get(host.renderer)?.();
        restores.delete(host.renderer);
    }
});
