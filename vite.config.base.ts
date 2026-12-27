import {defineConfig} from "vite";
import type {UserConfig} from "vite";

/**
 * Build config of a package: one dist/index.js, "@openglobus/og" stays external.
 * With the "module" file in exports of package.json it also builds dist/lazy for bundlers, where the dynamic imports
 * are in their own files.
 * @param {object} pkg - package.json of the package.
 * @returns {UserConfig} -
 */
export function extensionConfig(pkg: {
    version: string;
    peerDependencies: Record<string, string>;
    exports: { ".": { import: string; module?: string } };
}): UserConfig {
    const lazy = !!pkg.exports["."].module;

    return defineConfig({
        define: {
            __VERSION__: JSON.stringify(pkg.version),
            __OG_RANGE__: JSON.stringify(pkg.peerDependencies["@openglobus/og"])
        },
        build: {
            lib: {
                entry: "src/index.ts",
                fileName: "index",
                formats: ["es"]
            },
            rollupOptions: {
                external: ["@openglobus/og"],
                output: [
                    // globe.extensions.load imports it from a blob url, it can't import its own chunks
                    {codeSplitting: false},
                    ...(lazy ? [{dir: "dist/lazy", chunkFileNames: "[name].js"}] : [])
                ]
            }
        }
    });
}
