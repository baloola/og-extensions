import { afterEach, beforeEach, expect, test, vi } from "vitest";

globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
};
globalThis.IntersectionObserver ??= globalThis.ResizeObserver;

const { MyLocation } = await import("../src/MyLocation");

const PENDING = "og-mylocation-button__pending";
const ERROR = "og-mylocation-button__error";

let getCurrentPosition;

function setGeolocation(value) {
    Object.defineProperty(navigator, "geolocation", { value, configurable: true });
}

function createControl({ altitude = 1e7, ground = 200, horizontalViewAngle = 90, options } = {}) {
    const container = document.createElement("div");
    const planet = {
        camera: { getAltitude: () => altitude, verticalViewAngle: 90, horizontalViewAngle },
        getHeightAboveELL: vi.fn(async () => ground),
        flyLonLat: vi.fn()
    };
    const control = new MyLocation(options);
    control.planet = planet;
    control.addTo({ controls: {}, isInitialized: () => true, topRightContainer: () => container });
    return { control, planet, container, button: container.querySelector(".og-mylocation-button") };
}

function answer({ longitude = 10, latitude = 20, accuracy = 10 } = {}, call = 0) {
    getCurrentPosition.mock.calls[call][0]({ coords: { longitude, latitude, accuracy } });
}

function fail(code, message = "") {
    getCurrentPosition.mock.calls[0][1]({ code, message });
}

const flush = () => vi.advanceTimersByTimeAsync(0);
const message = (button) => button.querySelector(".og-mylocation-message")?.textContent;
const styles = () => [...document.head.querySelectorAll("style")].filter((s) => s.textContent.includes("og-mylocation"));

beforeEach(() => {
    vi.useFakeTimers();
    getCurrentPosition = vi.fn();
    setGeolocation({ getCurrentPosition });
    vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    delete navigator.geolocation;
});

test("requests the position only by a click and flies to it", async () => {
    const { planet, button } = createControl();
    expect(getCurrentPosition).not.toHaveBeenCalled();

    button.click();
    button.click();
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(button.classList.contains(PENDING)).toBe(true);

    answer();
    await flush();
    expect(button.classList.contains(PENDING)).toBe(false);
    expect(planet.flyLonLat).toHaveBeenCalledTimes(1);
    expect(planet.flyLonLat.mock.calls[0][0]).toMatchObject({ lon: 10, lat: 20, height: 5200 });
});

test("a camera lower than maxAltitude keeps its altitude over the terrain", async () => {
    const { planet, button } = createControl({ altitude: 700, ground: 3000, options: { maxAltitude: 1000 } });
    button.click();
    answer();
    await flush();
    expect(planet.flyLonLat.mock.calls[0][0].height).toBe(3700);
});

test("goes higher than maxAltitude to show the whole accuracy circle", async () => {
    const { planet, button } = createControl({ altitude: 700, ground: 0 });
    button.click();
    answer({ accuracy: 10000 });
    await flush();
    // The view angle is 90 degrees: the altitude is the radius with the margin
    expect(planet.flyLonLat.mock.calls[0][0].height).toBeCloseTo(12000);
});

test("fits the accuracy circle in the narrow side of the view", async () => {
    const { planet, button } = createControl({ ground: 0, horizontalViewAngle: 40 });
    button.click();
    answer({ accuracy: 10000 });
    await flush();
    expect(planet.flyLonLat.mock.calls[0][0].height).toBeCloseTo(12000 / Math.tan((20 * Math.PI) / 180));
});

test("shows the error next to the button, the message hides by itself", () => {
    const { planet, button } = createControl();
    button.click();
    fail(1, "User denied Geolocation");
    expect(message(button)).toBe("Location access is denied");
    expect(button.classList.contains(ERROR)).toBe(true);
    expect(button.classList.contains(PENDING)).toBe(false);
    expect(planet.flyLonLat).not.toHaveBeenCalled();

    vi.advanceTimersByTime(5000);
    expect(message(button)).toBeUndefined();
    expect(button.classList.contains(ERROR)).toBe(true);
});

test("the next click clears the error", async () => {
    const { planet, button } = createControl();
    button.click();
    fail(3);
    expect(button.title).toBe("My location: Location request timed out");

    button.click();
    expect(message(button)).toBeUndefined();
    expect(button.classList.contains(ERROR)).toBe(false);
    expect(button.title).toBe("My location");

    answer({}, 1);
    await flush();
    expect(planet.flyLonLat).toHaveBeenCalledTimes(1);
});

test("shows an error when geolocation is not supported", () => {
    setGeolocation(undefined);
    const { button } = createControl();
    button.click();
    expect(message(button)).toBe("Location is not supported");
});

test("does not fly after the control is removed", async () => {
    const first = createControl();
    first.button.click();
    first.control.remove();
    answer();

    // Removed while the terrain height is loading
    const second = createControl();
    second.button.click();
    answer({}, 1);
    second.control.remove();

    await flush();
    expect(first.container.children.length).toBe(0);
    expect(first.planet.flyLonLat).not.toHaveBeenCalled();
    expect(second.planet.flyLonLat).not.toHaveBeenCalled();
});

test("the styles are on the page while there is a control", () => {
    const before = styles().length;
    const { control } = createControl();
    expect(styles().length).toBeGreaterThan(0);
    control.remove();
    expect(styles().length).toBeLessThanOrEqual(before);
});
