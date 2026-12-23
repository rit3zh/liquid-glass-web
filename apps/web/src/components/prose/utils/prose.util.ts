function installTabs(packages: string) {
  return [
    { label: "bun", code: `bun add ${packages}` },
    { label: "npm", code: `npm install ${packages}` },
    { label: "pnpm", code: `pnpm add ${packages}` },
    { label: "yarn", code: `yarn add ${packages}` },
  ];
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export { escapeHtml, installTabs };
