import { defineExtension } from "@openglobus/og";
import { EntityEditor } from "./entityEditor/EntityEditor";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./entityEditor/EntityEditor";
export * from "./entityTree/EntityTree";
export * from "./entityTree/EntityTreeView";
export * from "./object3dManager/Object3dManager";

/**
 * Selects an entity by a click on the globe, moves and rotates it with the gizmo
 * and edits its properties in a dialog. Exports the EntityEditor control.
 * @example
 * import entityEditor from "@openglobus/ext-entity-editor";
 *
 * const globe = new Globe({ target: "map", extensions: [entityEditor] });
 *
 * const renderer = new Renderer("frame", { extensions: [entityEditor] });
 */
export default defineExtension<EntityEditor>({
    id: "og.entity-editor",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    activate(host) {
        const control = new EntityEditor();
        if (host.globe) {
            host.globe.planet.addControl(control);
        } else {
            host.renderer.addControl(control);
        }
        return control;
    },
    deactivate(host) {
        host.get<EntityEditor>("og.entity-editor")?.exports?.remove();
    }
});
