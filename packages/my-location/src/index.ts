import { defineExtension } from "@openglobus/og";
import { MyLocation } from "./MyLocation";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./MyLocation";

/**
 * Button in the top right corner, centers the map on the current position of the device.
 * Exports the MyLocation control.
 * @example
 * import myLocation from "@openglobus/ext-my-location";
 *
 * const globe = new Globe({ target: "map", extensions: [myLocation] });
 */
export default defineExtension<MyLocation>({
    id: "og.my-location",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        if (!host.globe) {
            throw new Error("og.my-location needs a Globe");
        }
        const control = new MyLocation();
        host.globe.planet.addControl(control);
        return control;
    },
    deactivate(host) {
        host.get<MyLocation>("og.my-location")?.exports?.remove();
    }
});
