import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";

const packageJson = require("./package.json");

export default [
  {
    input: "src/index.ts",
    external: ["@morvillestudios/maverick/render3d"],
    output: [
      {
        file: packageJson.main,
        format: "cjs",
        paths: {"@morvillestudios/maverick/render3d":"../render3d/index.js"},
        sourcemap: true,
      },
      {
        file: packageJson.module,
        format: "esm",
        paths: {"@morvillestudios/maverick/render3d":"../render3d/index.js"},
        sourcemap: true,
      },
    ],
    plugins: [
      resolve(),
      commonjs(),
      typescript({ tsconfig: "./tsconfig.json" }),
    ],
  },
];
