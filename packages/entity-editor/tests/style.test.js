import { beforeAll, expect, test } from "vitest";
import { EntityTree } from "../src/entityTree/EntityTree";
import { Object3dManager } from "../src/object3dManager/Object3dManager";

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
        topRightContainer: () => document.body
    };
}

test("the controls share one style element, the last removed takes it away", () => {
    const renderer = createRenderer();
    const tree = new EntityTree();
    const manager = new Object3dManager();

    tree.addTo(renderer);
    manager.addTo(renderer);
    expect(styles().length).toBe(1);

    tree.remove();
    expect(styles().length).toBe(1);
    expect(document.querySelector(".og-entityTreeControl")).toBeNull();

    manager.remove();
    expect(styles().length).toBe(0);
    expect(document.querySelector(".og-object3d-manager")).toBeNull();
});
