import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";

test("POST /api/triage requests manual review on model failures", async (t) => {
  process.env.PORT = "0";
  const { server } = await import("../server.mjs");
  if (!server.listening) await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const url = `http://127.0.0.1:${server.address().port}/api/triage`;
  for (const text of ["[timeout]", "[error]", "[bad-json]", "[bad-topic]", "[empty-draft]"]) {
    await t.test(text, async () => {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), {
        status: "manual_review",
        topic: null,
        draft: null,
      });
    });
  }
});
