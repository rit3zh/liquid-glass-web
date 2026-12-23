import type { Plugin, TransformResult } from "vite";
import {
  SHADER_LOADER_FILE_PATTERN,
  SHADER_LOADER_PLUGIN_NAME,
} from "./constants/shader-loader.const.ts";
import { toStringModule } from "./utils/shader-loader.util.ts";

function shaderLoader(): Plugin {
  return {
    name: SHADER_LOADER_PLUGIN_NAME,
    enforce: "pre",
    transform: {
      filter: { id: SHADER_LOADER_FILE_PATTERN },
      handler(source: string): TransformResult {
        return { code: toStringModule(source), map: null };
      },
    },
  };
}

export { shaderLoader };
