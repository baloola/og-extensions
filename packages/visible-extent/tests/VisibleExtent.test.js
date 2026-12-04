import { expect, test, vi } from "vitest";
import { Extent, LonLat, ShaderProgram } from "@openglobus/og";
import { patchSlice, writeExtentOffset } from "../src/visibleExtent";
import { addVisibleExtent, switchPrograms } from "../src/shader";

const FORWARD = `#version 300 es
precision highp float;
#define SLICE_SIZE 4
uniform float layerOpacityArr[SLICE_SIZE];
in vec4 vTextureCoord;
void main(void) {
    if (samplerCount > 0) blend(fragColor, samplerArr[0], tileOffsetArr[0], layerOpacityArr[0]);
    if (samplerCount > 1) blend(fragColor, samplerArr[1], tileOffsetArr[1], layerOpacityArr[1]);
}`;

const extent = (w, s, e, n) => new Extent(new LonLat(w, s), new LonLat(e, n));

const clipped = (visibleExtent) => ({ properties: { visibleExtent } });

const segment = (code, ext) => ({ _projection: { code }, getExtent: () => ext });

function offset(seg, layer) {
    const out = new Float32Array(4);
    writeExtentOffset(seg, layer, out, 0);
    return [...out];
}

test("the shader multiplies every layer opacity by the extent mask", () => {
    const src = addVisibleExtent(FORWARD);

    expect(src).toContain("uniform vec4 visibleExtentArr[SLICE_SIZE];");
    expect(src).toContain("(layerOpacityArr[0] * visibleExtentMask(visibleExtentArr[0]))");
    expect(src).toContain("(layerOpacityArr[1] * visibleExtentMask(visibleExtentArr[1]))");
    expect(src).toContain("uniform float layerOpacityArr[SLICE_SIZE];");
    expect(src.indexOf("float visibleExtentMask(vec4")).toBeLessThan(src.indexOf("void main"));
});

test("picking colors are masked", () => {
    const picking =
        "void main(void) { blendPicking(gl_FragColor, tileOffsetArr[0], samplerArr[0], m[0], pickingColorArr[0], 1.0); }";

    expect(addVisibleExtent(picking)).toContain("(pickingColorArr[0] * visibleExtentMask(visibleExtentArr[0]))");
});

test("a layer without an extent is not clipped", () => {
    expect(offset(segment("epsg:3857", extent(0, 0, 1, 1)), {})).toEqual([0.5, 0.5, 0, 0]);
});

test("the offset places the segment in the extent, north at the top", () => {
    const layer = clipped([
        [10, 40],
        [20, 50]
    ]);

    // the west half of the extent, the upper half of the segment texture
    expect(offset(segment("epsg:4326", extent(10, 40, 15, 50)), layer)).toEqual([0, 0, 0.5, 1]);
    expect(offset(segment("epsg:4326", extent(15, 30, 25, 40)), layer)).toEqual([0.5, 1, 1, 1]);

    // a new value is taken at once
    layer.properties.visibleExtent = extent(15, 30, 25, 40);
    expect(offset(segment("epsg:4326", extent(15, 30, 25, 40)), layer)).toEqual([0, 0, 1, 1]);

    layer.properties.visibleExtent = null;
    expect(offset(segment("epsg:4326", extent(15, 30, 25, 40)), layer)).toEqual([0.5, 0.5, 0, 0]);
});

test("mercator segments use the mercator extent, across the antimeridian too", () => {
    const layer = clipped(extent(170, -10, 190, 10));
    const merc = extent(170, -10, 190, 10).forwardMercator();
    const shifted = new Extent(
        new LonLat(merc.southWest.lon - 40075016.68557849, merc.southWest.lat),
        new LonLat(merc.northEast.lon - 40075016.68557849, merc.northEast.lat)
    );

    const [x, y, w, h] = offset(segment("epsg:3857", shifted), layer);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(0);
    expect(w).toBeCloseTo(1);
    expect(h).toBeCloseTo(1);
});

test("cube segments are not clipped", () => {
    const layer = clipped(extent(10, 40, 20, 50));
    vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(offset(segment("cube", extent(10, 40, 20, 50)), layer)).toEqual([0.5, 0.5, 0, 0]);
});

test("the slice keeps the offsets of its layers and uploads them, it is wrapped once", () => {
    class Slice {
        constructor(seg) {
            this.segment = seg;
            this.layers = [];
            this.tileOffsetArr = new Float32Array(16);
        }
        append(layer) {
            this.layers.push(layer);
        }
        uniforms(gl, shu) {
            gl.uniform4fv(shu.tileOffsetArr, this.tileOffsetArr);
        }
    }
    patchSlice(Slice);
    const { append } = Slice.prototype;
    patchSlice(Slice);
    expect(Slice.prototype.append).toBe(append);
    const layer = clipped(extent(10, 40, 20, 50));

    const slice = new Slice(segment("epsg:4326", extent(10, 40, 15, 50)));
    slice.append({});
    slice.append(layer);
    expect([...slice.visibleExtentArr.slice(0, 8)]).toEqual([0.5, 0.5, 0, 0, 0, 0, 0.5, 1]);

    const gl = { uniform4fv: vi.fn() };
    slice.uniforms(gl, { tileOffsetArr: 1 });
    expect(gl.uniform4fv).toHaveBeenCalledTimes(1);
    slice.uniforms(gl, { tileOffsetArr: 1, visibleExtentArr: 2 });
    expect(gl.uniform4fv).toHaveBeenLastCalledWith(2, slice.visibleExtentArr);
});

test("the segment programs are switched to the visible extent shaders and back", () => {
    const handler = {
        programs: {},
        addProgram(p) {
            this.programs[p.name] = p;
        },
        removeProgram(name) {
            delete this.programs[name];
        }
    };
    const forward = { uniforms: { a: "int" }, fragmentShader: FORWARD };
    handler.addProgram(new ShaderProgram("segment_screen_wl_forward", forward));
    handler.addProgram(new ShaderProgram("segment_colorPicking", { uniforms: {}, fragmentShader: FORWARD }));
    const depth = new ShaderProgram("segment_depth", { uniforms: {}, fragmentShader: FORWARD });
    handler.addProgram(depth);
    const restore = switchPrograms(handler);

    const clipped = handler.programs.segment_screen_wl_forward._material;
    expect(clipped.uniforms).toEqual({ a: "int", visibleExtentArr: "vec4" });
    expect(clipped.fragmentShader).toBe(addVisibleExtent(FORWARD));
    expect(handler.programs.segment_depth).toBe(depth);

    // the planet puts its own forward program when the atmosphere is switched, it stays
    const noatmos = new ShaderProgram("segment_screen_wl_forward", { uniforms: {}, fragmentShader: FORWARD });
    handler.addProgram(noatmos);

    restore();
    expect(handler.programs.segment_screen_wl_forward).toBe(noatmos);
    expect(handler.programs.segment_colorPicking._material.fragmentShader).toBe(FORWARD);
});
