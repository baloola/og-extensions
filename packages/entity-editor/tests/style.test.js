import { beforeAll, expect, test } from "vitest";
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

const styles = () => [...document.head.querySelectorAll("style")].filter((s) => s.textContent.includes("og-object3d"));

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
    const a = new Object3dManager({ name: "a" });
    const b = new Object3dManager({ name: "b" });

    a.addTo(createRenderer());
    b.addTo(createRenderer());
    expect(styles().length).toBe(1);

    a.remove();
    expect(styles().length).toBe(1);

    b.remove();
    expect(styles().length).toBe(0);
    expect(document.querySelector(".og-object3d-manager")).toBeNull();
});
