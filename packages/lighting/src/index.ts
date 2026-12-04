import { defineExtension } from "@openglobus/og";
import { Lighting } from "./Lighting";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./Lighting";

/**
 * Button in the top left corner, opens a dialog with the sun, atmosphere, tone mapping
 * and layer lighting settings. Exports the Lighting control.
 * @example
 * import lighting from "@openglobus/ext-lighting";
 *
 * const globe = new Globe({ target: "map", extensions: [lighting] });
 */
export default defineExtension<Lighting>({
    id: "og.lighting",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        if (!host.globe) {
            throw new Error("og.lighting needs a Globe");
        }
        const control = new Lighting();
        host.globe.planet.addControl(control);
        return control;
    },
    deactivate(host) {
        host.get<Lighting>("og.lighting")?.exports?.remove();
    }
});
