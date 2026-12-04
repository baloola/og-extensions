import { defineExtension } from "@openglobus/og";
import { ElevationProfileControl } from "./ElevationProfileControl";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./ElevationProfile";
export * from "./ElevationProfileScene";
export * from "./ElevationProfileView";
export * from "./ElevationProfileControl";

/**
 * Button in the top left corner, opens a dialog with the elevation profile of a track drawn on the globe.
 * Exports the ElevationProfileControl control.
 * @example
 * import elevationProfile from "@openglobus/ext-elevation-profile";
 *
 * const globe = new Globe({ target: "map", extensions: [elevationProfile] });
 */
export default defineExtension<ElevationProfileControl>({
    id: "og.elevation-profile",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        if (!host.globe) {
            throw new Error("og.elevation-profile needs a Globe");
        }
        const control = new ElevationProfileControl();
        host.globe.planet.addControl(control);
        return control;
    },
    deactivate(host) {
        host.get<ElevationProfileControl>("og.elevation-profile")?.exports?.remove();
    }
});
