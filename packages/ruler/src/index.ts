import { defineExtension } from "@openglobus/og";
import { RulerSwitcher } from "./RulerSwitcher";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./RulerScene";
export * from "./HeightRulerScene";
export * from "./Ruler";
export * from "./HeightRuler";
export * from "./RulerSwitcher";

/**
 * Ruler button in the top right corner, measures distances and heights on the ground.
 * Exports the RulerSwitcher control.
 * @example
 * import ruler from "@openglobus/ext-ruler";
 *
 * const globe = new Globe({ target: "map", extensions: [ruler] });
 */
export default defineExtension<RulerSwitcher>({
    id: "og.ruler",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        if (!host.globe) {
            throw new Error("og.ruler needs a Globe");
        }
        const switcher = new RulerSwitcher();
        host.globe.planet.addControl(switcher);
        return switcher;
    },
    deactivate(host) {
        host.get<RulerSwitcher>("og.ruler")?.exports?.remove();
    }
});
