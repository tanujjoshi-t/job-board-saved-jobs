
const jobsList = document.getElementById("jobs");
const savedJobsList = document.getElementById("saved-jobs");
const search = document.getElementById("search");
const message = document.getElementById("message");

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

function createJobCard(job, isSaved = false) {
  const li = document.createElement("li");

  const title = document.createElement("div");
  title.className = "job-title";
  title.textContent = job.title;

  const details = document.createElement("div");
  details.className = "job-details";
  details.textContent =
    `${job.company} · ${job.location} · Rs ${Number(job.stipend).toLocaleString("en-IN")} per month`;

  const button = document.createElement("button");
  button.textContent = isSaved ? "Remove" : "Save";

  if (isSaved) {
    button.className = "remove";
  }

  button.addEventListener("click", async () => {
    button.disabled = true;
    message.textContent = "";

    try {
      if (isSaved) {
        await apiRequest(
          `/api/saved/${encodeURIComponent(job.id)}`,
          { method: "DELETE" }
        );
      } else {
        await apiRequest("/api/saved", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ jobId: job.id })
        });
      }

      await refreshPage();
    } catch (error) {
      message.textContent = error.message;
      button.disabled = false;
    }
  });

  li.append(title, details, button);
  return li;
}

async function showJobs(query = "") {
  const jobs = await apiRequest(
    `/api/jobs?q=${encodeURIComponent(query)}`
  );

  const savedJobs = await apiRequest("/api/saved");
  const savedIds = new Set(savedJobs.map((job) => job.id));

  jobsList.replaceChildren();

  if (jobs.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No jobs found.";
    jobsList.append(empty);
    return;
  }

  for (const job of jobs) {
    jobsList.append(
      createJobCard(job, savedIds.has(job.id))
    );
  }
}

async function showSavedJobs() {
  const savedJobs = await apiRequest("/api/saved");

  savedJobsList.replaceChildren();

  if (savedJobs.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "You haven't saved any jobs yet.";
    savedJobsList.append(empty);
    return;
  }

  for (const job of savedJobs) {
    savedJobsList.append(createJobCard(job, true));
  }
}

async function refreshPage() {
  await Promise.all([
    showJobs(search.value),
    showSavedJobs()
  ]);
}

search.addEventListener("input", () => {
  showJobs(search.value).catch((error) => {
    message.textContent = error.message;
  });
});

refreshPage().catch((error) => {
  message.textContent = error.message;
});
