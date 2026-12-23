const SHADER_LOADER_FILE_PATTERN: RegExp = /\.(?:glsl|wgsl)$/;
const SHADER_LOADER_INCLUDE_PATTERN: RegExp =
  /^[ \t]*#include[ \t]+"([^"]+)"[ \t]*$/gm;
const SHADER_LOADER_PLUGIN_NAME = "liquid-glass:shader-loader";

export {
  SHADER_LOADER_FILE_PATTERN,
  SHADER_LOADER_INCLUDE_PATTERN,
  SHADER_LOADER_PLUGIN_NAME,
};
