// @vitest-environment node
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { beforeAll, describe, expect, test } from "vitest";
import pkg from "../package.json";

const root = fileURLToPath(new URL("..", import.meta.url));

const getFiles = ({ output }) => Object.fromEntries(output.map((chunk) => [chunk.fileName, chunk]));

describe("DragAndDrop bundle", () => {
    let single, lazy;

    beforeAll(async () => {
        [single, lazy] = (await build({ root, logLevel: "silent", build: { write: false } })).map(getFiles);
    }, 30000);

    test("is one file for globe.extensions.load", () => {
        expect(pkg.exports["."].import).toBe("./dist/index.js");
        expect(pkg.exports["./dist/index.js"]).toBe("./dist/index.js");
        expect(Object.keys(single)).toEqual(["index.js"]);
        expect(single["index.js"].imports).toEqual(["@openglobus/og"]);
        expect(single["index.js"].dynamicImports).toEqual([]);
    });

    test("has the GeoTIFF classes and the glTF parser in their own files for bundlers", () => {
        // A bundler takes the first condition it knows
        expect(Object.keys(pkg.exports["."])).toEqual(["types", "module", "import"]);
        expect(pkg.exports["."].module).toBe("./dist/lazy/index.js");
        expect(Object.keys(lazy).sort()).toEqual(["lazy/geoTiff.js", "lazy/gltf.js", "lazy/index.js"]);
        expect([...lazy["lazy/index.js"].dynamicImports].sort()).toEqual(["lazy/geoTiff.js", "lazy/gltf.js"]);

        const staticImport = lazy["lazy/index.js"].code.match(/^import \{([^}]*)\} from "@openglobus\/og";/m)[1];
        expect(staticImport).toContain("Control");
        expect(staticImport).not.toMatch(/GeoTIFFLayer|GeoTiffTerrain|Gltf/);
    });
});
