import { defineExtension } from "@openglobus/og";
import { EntityTree } from "./EntityTree";

declare const __VERSION__: string;
declare const __OG_RANGE__: string;

export * from "./EntityTree";
export * from "./EntityTreeView";

/**
 * Tree of entities and their children, a click on a row selects the entity in the entity editor
 * when og.entity-editor is added too. Exports the EntityTree control.
 * @example
 * import entityTree from "@openglobus/ext-entity-tree";
 *
 * const globe = new Globe({ target: "map", extensions: [entityEditor, entityTree] });
 *
 * const renderer = new Renderer("frame", { extensions: [entityTree] });
 */
export default defineExtension<EntityTree>({
    id: "og.entity-tree",
    version: __VERSION__,
    og: __OG_RANGE__,
    extensionApi: "^1",
    optional: { "og.entity-editor": "^2.0.0" },
    activate(host) {
        const control = new EntityTree();
        if (host.globe) {
            host.globe.planet.addControl(control);
        } else {
            host.renderer.addControl(control);
        }
        return control;
    },
    deactivate(host) {
        host.get<EntityTree>("og.entity-tree")?.exports?.remove();
    }
});
