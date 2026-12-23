const routeListeners: Set<() => void> = new Set<() => void>();

function subscribePathname(change: () => void): () => void {
  routeListeners.add(change);
  window.addEventListener("popstate", change);
  return () => {
    routeListeners.delete(change);
    window.removeEventListener("popstate", change);
  };
}

function normalizePathname(pathname: string): string {
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

function currentPathname(): string {
  return normalizePathname(window.location.pathname);
}

function navigate(href: string) {
  const url: URL = new URL(href, window.location.href);
  if (normalizePathname(url.pathname) === currentPathname() && url.hash) {
    window.location.hash = url.hash;
    return;
  }
  window.history.pushState(null, "", url);
  for (const listener of routeListeners) {
    listener();
  }
  const target: HTMLElement | null = url.hash
    ? document.getElementById(decodeURIComponent(url.hash.slice(1)))
    : null;
  if (target) {
    requestAnimationFrame(() => target.scrollIntoView());
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

export { currentPathname, navigate, subscribePathname };
