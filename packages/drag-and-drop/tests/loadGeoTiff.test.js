import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The geoTiff module is replaced to see when it is loaded, and to fail or hold its loading
const geoTiff = vi.hoisted(() => ({ loads: 0, error: null, gate: null }));

const layers = [];
const terrains = [];

function mockGeoTiff() {
    vi.doMock("../src/geoTiff.js", async () => {
        geoTiff.loads++;
        await geoTiff.gate;
        if (geoTiff.error) throw geoTiff.error;
        return {
            GeoTIFFLayer: class {
                constructor(name, options) {
                    Object.assign(this, { name, options, remove: vi.fn(), flyExtent: vi.fn() });
                    this.ready = new Promise((resolve) => (this.open = (isImagery) => resolve({ isImagery })));
                    layers.push(this);
                }
                whenReady() {
                    return this.ready;
                }
            },
            GeoTiffTerrain: class {
                constructor(name, options) {
                    Object.assign(this, { name, options, reader: { destroy: vi.fn() }, flyExtent: vi.fn() });
                    this.ready = new Promise((resolve) => (this.open = resolve));
                    terrains.push(this);
                }
                whenReady() {
                    return this.ready;
                }
            }
        };
    });
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
const file = (name) => new File([], name);

async function setup(options) {
    const { DragAndDrop } = await import("../src/DragAndDrop");
    // vi.resetModules makes another copy of the og, it warns about that
    warn.mockClear();
    const container = document.createElement("div");
    document.body.appendChild(container);

    const control = new DragAndDrop(options);
    control.geoObjectsLayer.remove = () => {};
    control.markersLayer.remove = () => {};
    const planet = {
        terrain: { name: "base" },
        addLayer: vi.fn(),
        addLayers: vi.fn(),
        setTerrain: vi.fn((terrain) => (planet.terrain = terrain)),
        removeTerrain: vi.fn(),
        getLonLatFromPixelTerrain: () => undefined
    };
    control.planet = planet;
    control.addTo({
        controls: {},
        isInitialized: () => true,
        getInnerContainer: () => container,
        getUIContainer: () => document.body,
        handler: { pixelRatio: 1, canvas: { getBoundingClientRect: () => ({ left: 0, top: 0 }) } }
    });

    function drop(...files) {
        const e = new Event("drop", { cancelable: true });
        Object.assign(e, { clientX: 0, clientY: 0, dataTransfer: { files } });
        container.dispatchEvent(e);
    }

    return { control, planet, drop };
}

async function answer(text) {
    const find = () =>
        [...document.querySelectorAll(".og-geotiff-type__button")].find((b) => b.textContent.trim() === text);
    await vi.waitFor(() => expect(find()).toBeTruthy());
    find().click();
}

let warn;

beforeEach(() => {
    vi.resetModules();
    Object.assign(geoTiff, { loads: 0, error: null, gate: null });
    layers.length = terrains.length = 0;
    mockGeoTiff();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
    warn.mockRestore();
    document.body.innerHTML = "";
});

describe("DragAndDrop loading the GeoTIFF classes", () => {
    test("only with a dropped GeoTIFF", async () => {
        const { drop } = await setup();

        drop(file("a.txt"));
        await settle();
        expect(geoTiff.loads).toBe(0);

        // Not together: vitest gives the real module to the second of two parallel imports of a mock
        drop(file("first.tif"));
        await vi.waitFor(() => expect(layers.length).toBe(1));
        drop(file("second.tif"));
        await vi.waitFor(() => expect(layers.length).toBe(2));
        expect(geoTiff.loads).toBe(1);
        expect(layers.map((l) => l.name)).toEqual(["__tif__first.tif", "__tif__second.tif"]);
    });

    test("never with onDrop", async () => {
        const onDrop = vi.fn();
        const { drop } = await setup({ onDrop });

        drop(file("dem.tif"));
        await answer("Terrain");
        await settle();

        expect(onDrop.mock.calls[0][0][0].tiffType).toBe("terrain");
        expect(geoTiff.loads).toBe(0);
    });

    test("a failure is a warning, the next drop tries again", async () => {
        const { drop, planet } = await setup();
        geoTiff.error = new Error("offline");

        drop(file("dem.tif"));
        await vi.waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
        expect(warn.mock.calls[0][0]).toBe("DragAndDrop: unable to add 'dem.tif'.");
        expect(layers).toEqual([]);

        // A browser fetches a failed module again, the vitest mock has to be told to
        geoTiff.error = null;
        mockGeoTiff();

        drop(file("dem.tif"));
        await vi.waitFor(() => expect(layers.length).toBe(1));
        layers[0].open(true);
        await vi.waitFor(() => expect(planet.addLayer).toHaveBeenCalledWith(layers[0]));
        expect(warn).toHaveBeenCalledTimes(1);
    });
});

describe("DragAndDrop removed while a GeoTIFF is being added", () => {
    test("during the loading of the classes", async () => {
        let open;
        geoTiff.gate = new Promise((resolve) => (open = resolve));
        const { control, drop } = await setup();

        drop(file("dem.tif"));
        await vi.waitFor(() => expect(geoTiff.loads).toBe(1));
        control.remove();
        open();
        await settle();

        expect(layers).toEqual([]);
        expect(warn).not.toHaveBeenCalled();
    });

    test("while the layer opens", async () => {
        for (const isImagery of [true, false]) {
            layers.length = 0;
            const { control, planet, drop } = await setup();

            drop(file("dem.tif"));
            await vi.waitFor(() => expect(layers.length).toBe(1));
            control.remove();
            layers[0].open(isImagery);
            await settle();

            expect(layers[0].remove).toHaveBeenCalledTimes(1);
            expect(planet.addLayer).not.toHaveBeenCalled();
            expect(control.tiffLayers).toEqual([]);
            expect(document.querySelector(".og-geotiff-type")).toBeNull();
        }
    });

    test("right after the answer", async () => {
        for (const type of ["Layer", "Terrain"]) {
            layers.length = 0;
            const { control, planet, drop } = await setup();

            drop(file("dem.tif"));
            await vi.waitFor(() => expect(layers.length).toBe(1));
            layers[0].open(false);
            await answer(type);
            control.remove();
            await settle();

            expect(layers[0].remove).toHaveBeenCalledTimes(1);
            expect(planet.addLayer).not.toHaveBeenCalled();
            expect(terrains).toEqual([]);
        }
    });

    test("while the terrain opens", async () => {
        const { control, planet, drop } = await setup();

        drop(file("dem.tif"));
        await vi.waitFor(() => expect(layers.length).toBe(1));
        layers[0].open(false);
        await answer("Terrain");
        await vi.waitFor(() => expect(terrains.length).toBe(1));
        control.remove();
        terrains[0].open();
        await settle();

        expect(terrains[0].reader.destroy).toHaveBeenCalledTimes(1);
        expect(planet.setTerrain).not.toHaveBeenCalled();
    });
});
