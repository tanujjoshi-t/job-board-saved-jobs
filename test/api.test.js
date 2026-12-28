
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createApp } from "../server.js";

async function startTestServer() {
  const directory = await mkdtemp(join(tmpdir(), "job-api-test-"));
  const savedJobsPath = join(directory, "saved-jobs.json");

  const server = createApp({ savedJobsPath });

  await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    baseUrl,
    cleanup: async () => {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
      await rm(directory, { recursive: true, force: true });
    }
  };
}

test("GET /api/saved returns an empty list initially", async () => {
  const app = await startTestServer();

  try {
    const response = await fetch(`${app.baseUrl}/api/saved`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), []);
  } finally {
    await app.cleanup();
  }
});

test("POST /api/saved saves a job without duplicates", async () => {
  const app = await startTestServer();

  try {
    for (let i = 0; i < 2; i++) {
      const response = await fetch(`${app.baseUrl}/api/saved`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId: "j1" })
      });

      assert.equal(response.status, 200);
    }

    const response = await fetch(`${app.baseUrl}/api/saved`);
    const saved = await response.json();

    assert.equal(saved.length, 1);
    assert.equal(saved[0].id, "j1");
  } finally {
    await app.cleanup();
  }
});

test("POST /api/saved rejects an unknown job ID", async () => {
  const app = await startTestServer();

  try {
    const response = await fetch(`${app.baseUrl}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "unknown" })
    });

    assert.equal(response.status, 404);

    const result = await response.json();
    assert.ok(result.error);
  } finally {
    await app.cleanup();
  }
});

test("DELETE /api/saved/:jobId removes a saved job", async () => {
  const app = await startTestServer();

  try {
    await fetch(`${app.baseUrl}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "j1" })
    });

    const response = await fetch(`${app.baseUrl}/api/saved/j1`);

    // GET is not the deletion method; use DELETE.
    assert.equal(response.status, 404);

    const deletion = await fetch(`${app.baseUrl}/api/saved/j1`, {
      method: "DELETE"
    });

    assert.equal(deletion.status, 200);

    const savedResponse = await fetch(`${app.baseUrl}/api/saved`);
    assert.deepEqual(await savedResponse.json(), []);
  } finally {
    await app.cleanup();
  }
});
