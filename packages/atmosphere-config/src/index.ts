import { defineExtension } from "@openglobus/og";
import { AtmosphereConfig } from "./AtmosphereConfig";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./AtmosphereConfig";

/**
 * Button in the top left corner, opens a dialog with the atmosphere scattering parameters.
 * Exports the AtmosphereConfig control.
 * @example
 * import atmosphereConfig from "@openglobus/ext-atmosphere-config";
 *
 * const globe = new Globe({ target: "map", extensions: [atmosphereConfig] });
 */
export default defineExtension<AtmosphereConfig>({
    id: "og.atmosphere-config",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        if (!host.globe) {
            throw new Error("og.atmosphere-config needs a Globe");
        }
        const control = new AtmosphereConfig();
        host.globe.planet.addControl(control);
        return control;
    },
    deactivate(host) {
        host.get<AtmosphereConfig>("og.atmosphere-config")?.exports?.remove();
    }
});
