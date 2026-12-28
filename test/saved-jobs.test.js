
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  loadSavedJobIds,
  addSavedJobId,
  removeSavedJobId
} from "../lib/saved-jobs.js";

async function createTempFile() {
  const directory = await mkdtemp(join(tmpdir(), "job-board-test-"));
  return {
    path: join(directory, "saved-jobs.json"),
    cleanup: () => rm(directory, { recursive: true, force: true })
  };
}

test("starts with an empty saved jobs list", async () => {
  const temp = await createTempFile();

  try {
    const saved = await loadSavedJobIds(temp.path);
    assert.deepEqual(saved, []);
  } finally {
    await temp.cleanup();
  }
});

test("saves a job without creating duplicates", async () => {
  const temp = await createTempFile();

  try {
    await addSavedJobId("j1", temp.path);
    const saved = await addSavedJobId("j1", temp.path);

    assert.deepEqual(saved, ["j1"]);
  } finally {
    await temp.cleanup();
  }
});

test("removes a saved job", async () => {
  const temp = await createTempFile();

  try {
    await addSavedJobId("j1", temp.path);
    await addSavedJobId("j2", temp.path);

    const saved = await removeSavedJobId("j1", temp.path);

    assert.deepEqual(saved, ["j2"]);
  } finally {
    await temp.cleanup();
  }
});
