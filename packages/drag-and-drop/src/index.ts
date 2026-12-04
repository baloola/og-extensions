import { defineExtension } from "@openglobus/og";
import { DragAndDrop } from "./DragAndDrop";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./GeoTiffTypeDialog";
export * from "./DragAndDrop";

/**
 * Adds files dropped on the globe: glb/gltf/obj models, images and GeoTIFF rasters or terrains.
 * Exports the DragAndDrop control.
 * @example
 * import dragAndDrop from "@openglobus/ext-drag-and-drop";
 *
 * const globe = new Globe({ target: "map", extensions: [dragAndDrop] });
 */
export default defineExtension<DragAndDrop>({
    id: "og.drag-and-drop",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    optional: { "og.entity-editor": "^1.0.0 || ^2.0.0" },
    activate(host) {
        if (!host.globe) {
            throw new Error("og.drag-and-drop needs a Globe");
        }
        const control = new DragAndDrop();
        host.globe.planet.addControl(control);
        return control;
    },
    deactivate(host) {
        host.get<DragAndDrop>("og.drag-and-drop")?.exports?.remove();
    }
});
