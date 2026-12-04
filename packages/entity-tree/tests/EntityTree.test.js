import { beforeAll, expect, test } from "vitest";
import { Entity, EntityGizmo } from "@openglobus/og";
import { EntityTree } from "../src/EntityTree";

beforeAll(() => {
    class ObserverStub {
        observe() {}
        unobserve() {}
        disconnect() {}
    }
    globalThis.ResizeObserver ??= ObserverStub;
    globalThis.IntersectionObserver ??= ObserverStub;
});

const styles = () => [...document.head.querySelectorAll("style")].filter((s) => s.textContent.includes("og-entityTree"));

function createRenderer() {
    return {
        controls: {},
        isInitialized: () => true,
        requestRedraw() {},
        getUIContainer: () => document.body,
        topRightContainer: () => document.body,
        addControl(control) {
            control.addTo(this);
        }
    };
}

test("the tree adds its style and takes it away when removed", () => {
    const tree = new EntityTree();
    tree.addTo(createRenderer());
    expect(styles().length).toBe(1);
    expect(document.querySelector(".og-entityTreeControl")).not.toBeNull();

    tree.remove();
    expect(styles().length).toBe(0);
    expect(document.querySelector(".og-entityTreeControl")).toBeNull();
});

test("a click on a row selects the entity in the editor of the renderer", () => {
    const renderer = createRenderer();
    const selected = [];
    const editor = Object.create(EntityGizmo.prototype);
    editor.events = { on() {}, off() {} };
    editor.selectEntity = (entity) => selected.push(entity);
    editor.getSelectedEntity = () => null;
    renderer.controls.EntityEditor = editor;

    const entity = new Entity({ name: "Cube" });
    const tree = new EntityTree({ entities: [entity] });
    tree.addTo(renderer);

    document.querySelector(".og-entityTree__entityBtn").click();
    expect(selected).toEqual([entity]);

    tree.remove();
});

test("the extension adds the tree to a renderer without a globe", async () => {
    globalThis.__VERSION__ = "0.0.0";
    globalThis.__OG_RANGE__ = "*";
    const { default: extension } = await import("../src/index");
    const renderer = createRenderer();
    const tree = extension.activate({ globe: null, renderer });
    expect(tree).toBeInstanceOf(EntityTree);
    expect(renderer.controls.EntityTree).toBe(tree);
    tree.remove();
});
