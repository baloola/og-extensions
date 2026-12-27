import { beforeEach, describe, expect, test, vi } from "vitest";
import { LonLat } from "@openglobus/og";
import { DragAndDrop } from "../src/DragAndDrop";

const loads = vi.hoisted(() => ({ gltf: 0, geoTiff: 0 }));
const Gltf = vi.hoisted(() => ({ loadGlb: null, loadGltf: null }));

vi.mock("../src/gltf.js", () => {
    loads.gltf++;
    return { Gltf };
});

vi.mock("../src/geoTiff.js", () => {
    loads.geoTiff++;
    return {};
});

beforeEach(() => {
    Gltf.loadGlb = vi.fn(async () => ({ toEntities: () => [] }));
    Gltf.loadGltf = vi.fn(async () => ({ toEntities: () => [] }));
});

describe("DragAndDrop loading the glTF parser", () => {
    test("only with a dropped glb or gltf, without the GeoTIFF classes", async () => {
        const control = new DragAndDrop();
        const lonLat = new LonLat(1, 2);

        await control.addFile(new File([], "a.txt"), lonLat);
        await control.addFile(new File([], "a.glb"));
        expect(loads).toEqual({ gltf: 0, geoTiff: 0 });

        await control.addFile(new File([], "a.glb"), lonLat);
        await control.addFile(new File([], "b.gltf"), lonLat);

        expect(loads).toEqual({ gltf: 1, geoTiff: 0 });
        expect(Gltf.loadGlb).toHaveBeenCalledTimes(1);
        expect(Gltf.loadGltf).toHaveBeenCalledTimes(1);
        expect(control.geoObjectsLayer.getEntities().map((e) => e.name)).toEqual(["a", "b"]);
    });

    test("a failure asks to reload the page", async () => {
        vi.resetModules();
        vi.doMock("../src/gltf.js", () => {
            throw new Error("offline");
        });
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const { DragAndDrop } = await import("../src/DragAndDrop");

        await expect(new DragAndDrop().addFile(new File([], "a.glb"), new LonLat(1, 2))).rejects.toThrow(
            "the glTF code is not loaded, reload the page"
        );
        warn.mockRestore();
    });
});
