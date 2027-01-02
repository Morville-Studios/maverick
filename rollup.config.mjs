import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";

const packageJson = require("./package.json");

export default [
  {
    input: "src/index.ts",
    external: ["@morvillestudios/maverick/render3d"],
    // Keep local debugger maps without pointing consumers at unpublished files.
    output: [
      {
        file: packageJson.main,
        format: "cjs",
        paths: {"@morvillestudios/maverick/render3d":"../render3d/index.js"},
        sourcemap: "hidden",
      },
      {
        file: packageJson.module,
        format: "esm",
        paths: {"@morvillestudios/maverick/render3d":"../render3d/index.js"},
        sourcemap: "hidden",
      },
    ],
    plugins: [
      resolve(),
      commonjs(),
      // Preserve classes so consumers can drop unused exports without declaring
      // all downlevel class factories free of side effects.
      typescript({ tsconfig: "./tsconfig.json", compilerOptions: { target: "ES2022", removeComments: true, useDefineForClassFields: false } }),
    ],
  },
];
