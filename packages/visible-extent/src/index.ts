import * as og from "@openglobus/og";
import { defineExtension, type Extent, type Layer } from "@openglobus/og";
import { getVisibleExtent, patchSlice, setVisibleExtent, type SliceClass } from "./visibleExtent";
import { switchPrograms } from "./shader";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export { getVisibleExtent, setVisibleExtent, patchSlice } from "./visibleExtent";
export { addVisibleExtent, switchPrograms } from "./shader";

export interface IVisibleExtent {
    set(layer: Layer, extent: Extent | null): void;
    get(layer: Layer): Extent | null;
}

const restores = new WeakMap<object, () => void>();

/**
 * Draws a layer only inside the given extent. The layer stays loaded as it is,
 * the segment shader hides it outside the extent, picking included.
 * @example
 * const { exports: visibleExtent } = await globe.extensions.load(
 *     "https://cdn.jsdelivr.net/npm/@openglobus/ext-visible-extent/dist/index.js"
 * );
 * visibleExtent.set(osm, new Extent(new LonLat(5, 45), new LonLat(15, 55)));
 */
export default defineExtension<IVisibleExtent>({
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

        const renderer = host.renderer;

        patchSlice(Slice);

        restores.set(renderer, switchPrograms(renderer.handler));

        return {
            set(layer, extent) {
                setVisibleExtent(layer, extent);
                renderer.requestRedraw();
            },
            get: getVisibleExtent
        };
    },
    deactivate(host) {
        restores.get(host.renderer)?.();
        restores.delete(host.renderer);
    }
});
