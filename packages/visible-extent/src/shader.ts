import {ShaderProgram, type Handler} from "@openglobus/og";

const MAIN = `uniform vec4 visibleExtentArr[SLICE_SIZE];

float visibleExtentMask(vec4 e) {
    vec2 c = e.xy + vTextureCoord.xy * e.zw;
    return step(0.0, c.x) * step(c.x, 1.0) * step(0.0, c.y) * step(c.y, 1.0);
}

void main(`;

/** Text of the openglobus segment fragment shaders and what it becomes. */
const REPLACEMENTS: [string, string][] = [
    ["void main(", MAIN],
    ["layerOpacityArr[0]", "(layerOpacityArr[0] * visibleExtentMask(visibleExtentArr[0]))"],
    ["layerOpacityArr[1]", "(layerOpacityArr[1] * visibleExtentMask(visibleExtentArr[1]))"],
    ["layerOpacityArr[2]", "(layerOpacityArr[2] * visibleExtentMask(visibleExtentArr[2]))"],
    ["layerOpacityArr[3]", "(layerOpacityArr[3] * visibleExtentMask(visibleExtentArr[3]))"],
    ["pickingColorArr[0]", "(pickingColorArr[0] * visibleExtentMask(visibleExtentArr[0]))"],
    ["pickingColorArr[1]", "(pickingColorArr[1] * visibleExtentMask(visibleExtentArr[1]))"],
    ["pickingColorArr[2]", "(pickingColorArr[2] * visibleExtentMask(visibleExtentArr[2]))"],
    ["pickingColorArr[3]", "(pickingColorArr[3] * visibleExtentMask(visibleExtentArr[3]))"]
];

/**
 * @param {string} source - Segment fragment shader of openglobus.
 * @returns {string} - The shader with the layer opacities and picking colors masked by the visible extent.
 */
export function addVisibleExtent(source: string): string {
    for (const [from, to] of REPLACEMENTS) {
        source = source.replaceAll(from, to);
    }
    return source;
}

type ProgramMaterial = ConstructorParameters<typeof ShaderProgram>[1];

function withVisibleExtent(name: string, material: ProgramMaterial): ShaderProgram {
    return new ShaderProgram(name, {
        ...material,
        uniforms: {...material.uniforms, visibleExtentArr: "vec4"},
        fragmentShader: addVisibleExtent(material.fragmentShader)
    });
}

/**
 * Switches the segment programs to the shaders with the visible extent.
 * @param {Handler} h - Renderer handler.
 * @returns {() => void} - Switches the programs back.
 */
export function switchPrograms(h: Handler): () => void {
    const forwardMaterial = h.programs.segment_screen_wl_forward["_material"];
    const pickingMaterial = h.programs.segment_colorPicking["_material"];
    const deferredMaterial = h.programs.segment_screen_deferred?.["_material"];

    const forward = withVisibleExtent("segment_screen_wl_forward", forwardMaterial);
    h.removeProgram("segment_screen_wl_forward");
    h.addProgram(forward);

    h.removeProgram("segment_colorPicking");
    h.addProgram(withVisibleExtent("segment_colorPicking", pickingMaterial));

    if (deferredMaterial) {
        h.removeProgram("segment_screen_deferred");
        h.addProgram(withVisibleExtent("segment_screen_deferred", deferredMaterial));
    }

    return () => {
        if (h.programs.segment_screen_wl_forward === forward) {
            h.removeProgram("segment_screen_wl_forward");
            h.addProgram(new ShaderProgram("segment_screen_wl_forward", forwardMaterial));
        }

        h.removeProgram("segment_colorPicking");
        h.addProgram(new ShaderProgram("segment_colorPicking", pickingMaterial));

        if (deferredMaterial) {
            h.removeProgram("segment_screen_deferred");
            h.addProgram(new ShaderProgram("segment_screen_deferred", deferredMaterial));
        }
    };
}
