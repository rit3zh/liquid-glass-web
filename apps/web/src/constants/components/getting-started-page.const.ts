const GETTING_STARTED_PAGE_FOLDERS_CODE = `packages/core/           the engine, its shaders and the DOM painter
packages/react/          the components
packages/shader-loader/  the Vite plugin that loads the .glsl files`;

const GETTING_STARTED_PAGE_DEPENDENCIES_CODE = `{
  "dependencies": {
    "@liquid-glass/core": "workspace:*",
    "@liquid-glass/react": "workspace:*"
  },
  "devDependencies": {
    "@liquid-glass/shader-loader": "workspace:*"
  }
}`;

const GETTING_STARTED_PAGE_VITE_CODE = `import { shaderLoader } from '@liquid-glass/shader-loader';

export default defineConfig({
  plugins: [shaderLoader()],
});`;

const GETTING_STARTED_PAGE_SOURCE_CODE = `@import "tailwindcss";

@source "../../../packages/react/src";`;

const GETTING_STARTED_PAGE_STYLES_CODE = `@layer components {
  [data-glass-view]:not([data-glass-mode="gl"]) {
    background-color: var(--glass-tint, rgb(255 255 255 / 0.16));
    backdrop-filter: blur(var(--glass-blur, 10px)) saturate(1.7);
    box-shadow:
      inset 0 1px 0 0 rgb(255 255 255 / 0.5),
      inset 0 0 0 1px rgb(255 255 255 / 0.18),
      0 8px 24px -6px rgb(0 0 0 / 0.18);
  }

  @media (prefers-reduced-transparency: reduce) {
    [data-glass-view] {
      background-color: color-mix(in oklab, var(--background) 88%, transparent) !important;
      backdrop-filter: blur(24px) !important;
    }
    [data-glass-canvas] {
      display: none;
    }
  }
}`;

const GETTING_STARTED_PAGE_WRAP_YOUR_APP_CODE = `import { GlassBackdrop } from '@liquid-glass/react';

export function App() {
  return (
    <GlassBackdrop className="min-h-dvh">
      <Routes />
    </GlassBackdrop>
  );
}`;

export {
  GETTING_STARTED_PAGE_DEPENDENCIES_CODE,
  GETTING_STARTED_PAGE_FOLDERS_CODE,
  GETTING_STARTED_PAGE_SOURCE_CODE,
  GETTING_STARTED_PAGE_STYLES_CODE,
  GETTING_STARTED_PAGE_VITE_CODE,
  GETTING_STARTED_PAGE_WRAP_YOUR_APP_CODE,
};
