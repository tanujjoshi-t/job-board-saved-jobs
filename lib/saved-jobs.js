
import { readFile, writeFile } from "node:fs/promises";

const DEFAULT_PATH = new URL("../saved-jobs.json", import.meta.url);

export async function loadSavedJobIds(path = DEFAULT_PATH) {
  try {
    const raw = await readFile(path, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

export async function addSavedJobId(jobId, path = DEFAULT_PATH) {
  const savedIds = await loadSavedJobIds(path);

  if (!savedIds.includes(jobId)) {
    savedIds.push(jobId);
    await writeFile(path, JSON.stringify(savedIds, null, 2));
  }

  return savedIds;
}

export async function removeSavedJobId(jobId, path = DEFAULT_PATH) {
  const savedIds = await loadSavedJobIds(path);
  const updatedIds = savedIds.filter((id) => id !== jobId);

  await writeFile(path, JSON.stringify(updatedIds, null, 2));

  return updatedIds;
}
