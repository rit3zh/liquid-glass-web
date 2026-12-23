import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

it("responds to /api/hello using the configured Worker binding", async () => {
  const response = await exports.default.fetch("https://example.com/api/hello");
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ message: "Hello World!" });
});

it("returns 404 for unknown API routes", async () => {
  const response = await exports.default.fetch("https://example.com/api/nope");
  expect(response.status).toBe(404);
});
