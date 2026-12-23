function revealLink(link: HTMLAnchorElement | null) {
  link?.scrollIntoView({ block: "nearest" });
}

export { revealLink };
