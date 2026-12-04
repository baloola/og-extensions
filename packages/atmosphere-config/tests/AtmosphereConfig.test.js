import { beforeAll, expect, test } from "vitest";
import { AtmosphereConfig } from "../src/AtmosphereConfig";

beforeAll(() => {
    class ObserverStub {
        observe() {}
        unobserve() {}
        disconnect() {}
    }
    globalThis.ResizeObserver ??= ObserverStub;
    globalThis.IntersectionObserver ??= ObserverStub;
});

const styles = () => [...document.head.querySelectorAll("style")].filter((s) => s.textContent.includes("og-atmosphere"));

function createPlanet() {
    const atmosphereControl = {
        parameters: { ATMOS_HEIGHT: 100000, RAYLEIGH_SCALE: 0.08, scatteringColor: [1, 1, 1] },
        setParameters(p) {
            this.updated = { ...p };
        }
    };
    return {
        atmosphereControl,
        ellipsoid: { getPolarSize: () => 6356752, getEquatorialSize: () => 6378137 },
        renderer: {
            controls: {},
            isInitialized: () => true,
            getUIContainer: () => document.body,
            topLeftContainer: () => document.body
        }
    };
}

test("a slider sets the atmosphere parameter, removal takes the dialog and styles away", () => {
    const planet = createPlanet();
    const config = new AtmosphereConfig();
    config.planet = planet;
    config.addTo(planet.renderer);

    expect(styles().length).toBe(1);
    expect(config._height.value).toBe(100000);

    config._height.value = 50000;
    expect(planet.atmosphereControl.updated.ATMOS_HEIGHT).toBe(50000);

    config.remove();

    expect(styles().length).toBe(0);
    expect(document.querySelector(".og-atmosphere")).toBeNull();
    expect(document.querySelector(".og-atmosphere_button")).toBeNull();
});
