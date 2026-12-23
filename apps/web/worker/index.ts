import { env } from "cloudflare:workers";

export default {
  async fetch(request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/hello") {
      return Response.json({ message: `Hello ${env.WORLD}!` });
    }

    if (url.pathname.startsWith("/api/")) {
      return new Response("Not found", { status: 404 });
    }

    return new HTMLRewriter()
      .on('meta[property="og:image"]', {
        element(meta) {
          const image = meta.getAttribute("content") ?? "";
          meta.setAttribute("content", new URL(image, url.origin).href);
        },
      })
      .transform(await env.ASSETS.fetch(request));
  },
} satisfies ExportedHandler;
