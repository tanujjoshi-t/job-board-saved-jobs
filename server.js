
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import { loadJobs, searchJobs, findJob } from "./lib/jobs.js";
import {
  loadSavedJobIds,
  addSavedJobId,
  removeSavedJobId
} from "./lib/saved-jobs.js";

const PORT = Number(process.env.PORT ?? 3000);

function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8"
  });
  res.end(JSON.stringify(body));
}

async function readRequestBody(req) {
  let body = "";

  for await (const chunk of req) {
    body += chunk;

    if (body.length > 10000) {
      throw new Error("Request body too large");
    }
  }

  return JSON.parse(body);
}

export function createApp({
  jobsPath,
  savedJobsPath
} = {}) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");

      // Get all jobs or search jobs
      if (req.method === "GET" && url.pathname === "/api/jobs") {
        const jobs = await loadJobs(jobsPath);
        return sendJson(
          res,
          200,
          searchJobs(jobs, url.searchParams.get("q"))
        );
      }

      // Get saved jobs
      if (req.method === "GET" && url.pathname === "/api/saved") {
        const jobs = await loadJobs(jobsPath);
        const savedIds = await loadSavedJobIds(savedJobsPath);

        const savedJobs = savedIds
          .map((id) => findJob(jobs, id))
          .filter(Boolean);

        return sendJson(res, 200, savedJobs);
      }

      // Save a job
      if (req.method === "POST" && url.pathname === "/api/saved") {
        let body;

        try {
          body = await readRequestBody(req);
        } catch {
          return sendJson(res, 400, { error: "Invalid JSON body" });
        }

        if (typeof body.jobId !== "string" || !body.jobId.trim()) {
          return sendJson(res, 400, {
            error: "A valid jobId is required"
          });
        }

        const jobs = await loadJobs(jobsPath);
        const job = findJob(jobs, body.jobId);

        if (!job) {
          return sendJson(res, 404, {
            error: `Job not found: ${body.jobId}`
          });
        }

        await addSavedJobId(body.jobId, savedJobsPath);

        return sendJson(res, 200, {
          message: "Job saved successfully",
          job
        });
      }

      // Remove a saved job
      const deleteMatch = url.pathname.match(/^\/api\/saved\/([^/]+)$/);

      if (req.method === "DELETE" && deleteMatch) {
        const jobId = decodeURIComponent(deleteMatch[1]);
        const jobs = await loadJobs(jobsPath);
        const job = findJob(jobs, jobId);

        if (!job) {
          return sendJson(res, 404, {
            error: `Job not found: ${jobId}`
          });
        }

        await removeSavedJobId(jobId, savedJobsPath);

        return sendJson(res, 200, {
          message: "Job removed successfully"
        });
      }

      // Serve the frontend
      if (
        req.method === "GET" &&
        (url.pathname === "/" || url.pathname === "/app.js")
      ) {
        const file = url.pathname === "/" ? "index.html" : "app.js";
        const type = file.endsWith(".html")
          ? "text/html"
          : "text/javascript";

        const content = await readFile(
          new URL(`./public/${file}`, import.meta.url)
        );

        res.writeHead(200, {
          "content-type": `${type}; charset=utf-8`
        });

        return res.end(content);
      }

      return sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      console.error(err);

      if (!res.headersSent) {
        return sendJson(res, 500, {
          error: "Something went wrong"
        });
      }
    }
  });
}

// Start server when run directly
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  createApp().listen(PORT, () => {
    console.log(`Job board on http://localhost:${PORT}`);
  });
}
