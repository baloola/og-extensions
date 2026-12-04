import { beforeAll, expect, test } from "vitest";
import { createEvents } from "@openglobus/og";
import { Lighting } from "../src/Lighting";

beforeAll(() => {
    class ObserverStub {
        observe() {}
        unobserve() {}
        disconnect() {}
    }
    globalThis.ResizeObserver ??= ObserverStub;
    globalThis.IntersectionObserver ??= ObserverStub;
});

const styles = () => [...document.head.querySelectorAll("style")].filter((s) => s.textContent.includes("og-lighing"));

function createPlanet() {
    const renderer = {
        controls: {},
        gamma: 1,
        exposure: 1,
        whitepoint: 1,
        lightAmbient: new Float32Array([0.1, 0.1, 0.1]),
        lightDiffuse: new Float32Array([1, 1, 1]),
        lightSpecular: new Float32Array([0, 0, 0, 10]),
        isInitialized: () => true,
        requestRedraw() {},
        getToneMapping: () => "TONE_MAPPING_LINEAR",
        getUIContainer: () => document.body,
        topLeftContainer: () => document.body
    };
    const layer = { name: "osm", opacity: 1, nightTextureCoefficient: 1 };
    return {
        renderer,
        layers: [layer],
        shadeMode: 0.5,
        atmosphereEnabled: true,
        nightTextureCoefficient: 1,
        events: createEvents(["layeradd", "layerremove"])
    };
}

test("the control adds its button, dialog and styles and removes them", () => {
    const planet = createPlanet();
    const lighting = new Lighting();
    lighting.planet = planet;
    lighting.addTo(planet.renderer);

    expect(styles().length).toBe(1);
    expect(document.querySelector(".og-lighting_button")).not.toBeNull();
    expect(document.querySelector(".og-lighing #layers").value).toBe("osm");
    expect(planet.events.layeradd.handlers.length).toBe(1);

    lighting.remove();

    expect(styles().length).toBe(0);
    expect(document.querySelector(".og-lighting_button")).toBeNull();
    expect(document.querySelector(".og-lighing")).toBeNull();
    expect(planet.events.layeradd.handlers.length).toBe(0);
    expect(planet.renderer.controls).toEqual({});
});
