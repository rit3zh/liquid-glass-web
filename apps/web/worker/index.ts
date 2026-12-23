import { env } from "cloudflare:workers";

export default {
  fetch(request): Response {
    const url = new URL(request.url);

    if (url.pathname === "/api/hello") {
      return Response.json({ message: `Hello ${env.WORLD}!` });
    }

    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler;
