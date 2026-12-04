import { describe, expect, test, vi } from "vitest";
import { addStyle, releaseStyle } from "../src/style";
import { ElevationProfileView } from "../src/ElevationProfileView";

const styles = () => [...document.head.querySelectorAll("style")].filter((s) => s.textContent.includes("og-elevationprofile"));

describe("elevation profile", () => {
    test("styles stay on the page while any control uses them", () => {
        addStyle();
        addStyle();
        expect(styles().length).toBe(1);

        releaseStyle();
        expect(styles().length).toBe(1);

        releaseStyle();
        expect(styles().length).toBe(0);

        releaseStyle();
        addStyle();
        expect(styles().length).toBe(1);
        releaseStyle();
    });

    test("the removed view stops listening to the page", () => {
        globalThis.ResizeObserver ||= class {
            observe() {}
            disconnect() {}
        };
        const view = new ElevationProfileView();
        view.appendTo(document.body);

        const off = vi.spyOn(document.body, "removeEventListener");
        view.remove();

        const names = off.mock.calls.map((c) => c[0]);
        expect(names).toEqual(expect.arrayContaining(["mousemove", "mousedown", "mouseup", "wheel"]));
        expect(view.el.parentNode).toBe(null);
        off.mockRestore();
    });
});
