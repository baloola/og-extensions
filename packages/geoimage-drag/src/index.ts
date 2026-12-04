import { defineExtension } from "@openglobus/og";
import { GeoImageDragControl } from "./GeoImageDragControl";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./GeoImageDragControl";

/**
 * Button in the top right corner, lets drag the corners of geo image layers on the globe.
 * Exports the GeoImageDragControl control.
 * @example
 * import geoImageDrag from "@openglobus/ext-geoimage-drag";
 *
 * const globe = new Globe({ target: "map", extensions: [geoImageDrag] });
 */
export default defineExtension<GeoImageDragControl>({
    id: "og.geoimage-drag",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        if (!host.globe) {
            throw new Error("og.geoimage-drag needs a Globe");
        }
        const control = new GeoImageDragControl();
        host.globe.planet.addControl(control);
        return control;
    },
    deactivate(host) {
        host.get<GeoImageDragControl>("og.geoimage-drag")?.exports?.remove();
    }
});
