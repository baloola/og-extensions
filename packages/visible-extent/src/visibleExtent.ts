import { Extent, LonLat, mercator, type Layer } from "@openglobus/og";

interface ILayerExtent {
    lonLat: Extent;
    merc: Extent;
}

interface ISegment {
    _projection: { code: string } | null;
    getExtent(): Extent;
}

interface ISlice {
    segment: ISegment;
    layers: Layer[];
    tileOffsetArr: Float32Array;
    visibleExtentArr?: Float32Array;
    visibleExtentPatched?: boolean;
    append(layer: Layer, material: unknown): void;
    uniforms(gl: WebGL2RenderingContext, shu: Record<string, WebGLUniformLocation>): void;
}

export type SliceClass = { prototype: ISlice };

// Kept on the layer: every copy of the extension, loaded for another globe, reads the same.
type IClippedLayer = Layer & { _visibleExtent?: ILayerExtent };

let cubeWarned = false;

function toMercator(lonLat: Extent): Extent {
    const clampLat = (lat: number) => Math.min(Math.max(lat, mercator.MIN_LAT), mercator.MAX_LAT);
    return new Extent(
        new LonLat(lonLat.southWest.lon, clampLat(lonLat.southWest.lat)).forwardMercator(),
        new LonLat(lonLat.northEast.lon, clampLat(lonLat.northEast.lat)).forwardMercator()
    );
}

/**
 * Sets the extent the layer is drawn in, null draws the whole layer again.
 * @param {Layer} layer - Layer.
 * @param {Extent | null} extent - Extent in degrees.
 */
export function setVisibleExtent(layer: Layer, extent: Extent | null): void {
    if (extent) {
        (layer as IClippedLayer)._visibleExtent = { lonLat: extent.clone(), merc: toMercator(extent) };
    } else {
        delete (layer as IClippedLayer)._visibleExtent;
    }
}

/**
 * @param {Layer} layer - Layer.
 * @returns {Extent | null} - Extent the layer is drawn in.
 */
export function getVisibleExtent(layer: Layer): Extent | null {
    return (layer as IClippedLayer)._visibleExtent?.lonLat.clone() ?? null;
}

// The same shift as the layer textures take across the antimeridian.
function getCyclicLonShift(source: Extent, target: Extent, worldWidth: number): number {
    const sourceCenter = (source.southWest.lon + source.northEast.lon) * 0.5;
    const targetCenter = (target.southWest.lon + target.northEast.lon) * 0.5;
    if (source.northEast.lon - source.southWest.lon >= worldWidth) {
        return 0.0;
    }
    const k0 = Math.round((targetCenter - sourceCenter) / worldWidth);
    let bestShift = k0 * worldWidth;
    let bestScore = Number.POSITIVE_INFINITY;
    for (let dk = -1; dk <= 1; dk++) {
        const shift = (k0 + dk) * worldWidth;
        const sw = source.southWest.lon + shift;
        const ne = source.northEast.lon + shift;
        const overlaps = target.southWest.lon <= ne && target.northEast.lon >= sw;
        const score = Math.abs((sw + ne) * 0.5 - targetCenter) + (overlaps ? 0.0 : worldWidth);
        if (score < bestScore) {
            bestScore = score;
            bestShift = shift;
        }
    }
    return bestShift;
}

/**
 * Writes where the segment lies in the layer extent: extent coordinate = xy + segment texture coordinate * zw.
 * [0.5, 0.5, 0, 0] is inside everywhere, the layer is not clipped.
 * @param {ISegment} segment - Segment.
 * @param {Layer} layer - Layer.
 * @param {Float32Array} out - Slice array.
 * @param {number} i - Index of the layer vec4.
 */
export function writeExtentOffset(segment: ISegment, layer: Layer, out: Float32Array, i: number): void {
    const e = (layer as IClippedLayer)._visibleExtent;
    const code = segment._projection?.code;

    let source: Extent | undefined, worldWidth: number;
    if (!e) {
        source = undefined;
    } else if (code === "epsg:3857") {
        source = e.merc;
        worldWidth = mercator.POLE2;
    } else if (code === "epsg:4326" || code === "equi") {
        source = e.lonLat;
        worldWidth = 360.0;
    } else {
        if (!cubeWarned) {
            cubeWarned = true;
            console.warn("og.visible-extent: cube segments are not clipped");
        }
        source = undefined;
    }

    if (!source) {
        out[i] = out[i + 1] = 0.5;
        out[i + 2] = out[i + 3] = 0.0;
        return;
    }

    const target = segment.getExtent();
    const shift = getCyclicLonShift(source, target, worldWidth!);
    const sw = source.southWest.lon + shift;
    const width = source.northEast.lon + shift - sw;
    const height = source.northEast.lat - source.southWest.lat;

    if (!(width > 0 && height > 0)) {
        // empty extent, nothing is drawn
        out[i] = out[i + 1] = 2.0;
        out[i + 2] = out[i + 3] = 0.0;
        return;
    }

    out[i] = (target.southWest.lon - sw) / width;
    out[i + 1] = (source.northEast.lat - target.northEast.lat) / height;
    out[i + 2] = (target.northEast.lon - target.southWest.lon) / width;
    out[i + 3] = (target.northEast.lat - target.southWest.lat) / height;
}

/**
 * Gives every slice the extent offsets of its layers and uploads them with the other layer uniforms.
 * Done once and kept: without the extension programs and extents the slice only writes "not clipped".
 * @param {SliceClass} Slice - Slice class of openglobus.
 */
export function patchSlice(Slice: SliceClass): void {
    const proto = Slice.prototype;
    if (proto.visibleExtentPatched) {
        return;
    }
    proto.visibleExtentPatched = true;
    const { append, uniforms } = proto;

    proto.append = function (this: ISlice, layer, material) {
        append.call(this, layer, material);
        this.visibleExtentArr ||= new Float32Array(this.tileOffsetArr.length);
        writeExtentOffset(this.segment, layer, this.visibleExtentArr, (this.layers.length - 1) * 4);
    };

    proto.uniforms = function (this: ISlice, gl, shu) {
        uniforms.call(this, gl, shu);
        if (shu.visibleExtentArr && this.visibleExtentArr) {
            gl.uniform4fv(shu.visibleExtentArr, this.visibleExtentArr);
        }
    };
}
