import { defineExtension } from "@openglobus/og";
import { DrawingSwitcher } from "./DrawingSwitcher";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./PolygonDrawingScene";
export * from "./LineStringDrawingScene";
export * from "./DrawingControl";
export * from "./DrawingSwitcher";

/**
 * Drawing buttons in the top right corner, draw polygons and lines on the ground.
 * Exports the DrawingSwitcher control.
 * @example
 * import drawing from "@openglobus/ext-drawing";
 *
 * const globe = new Globe({ target: "map", extensions: [drawing] });
 */
export default defineExtension<DrawingSwitcher>({
    id: "og.drawing",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        if (!host.globe) {
            throw new Error("og.drawing needs a Globe");
        }
        const switcher = new DrawingSwitcher();
        host.globe.planet.addControl(switcher);
        return switcher;
    },
    deactivate(host) {
        host.get<DrawingSwitcher>("og.drawing")?.exports?.remove();
    }
});
