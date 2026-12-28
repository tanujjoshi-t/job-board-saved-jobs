# Job Board – Saved Jobs Feature

A lightweight job board application built with Node.js as part of an InsiderOne AI Python Software Technician work sample.

This project includes job searching, saved-job management, REST API endpoints, and automated testing. The job listings and company names used in the application are fictional.

## Features

- Browse available job listings.
- Search jobs using keywords.
- Save jobs for later.
- View saved jobs.
- Remove jobs from saved listings.
- Persistent saved-job storage using JSON.
- Duplicate prevention and invalid-request handling.

## Tech Stack

- **Runtime:** Node.js 20+
- **Backend:** Node.js HTTP server
- **Frontend:** HTML, CSS, JavaScript
- **Data Storage:** JSON files
- **Testing:** Node.js built-in test runner
- **Version Control:** Git

## My Contributions

As part of the work sample, I worked on implementing and validating the Saved Jobs functionality.

My contributions included:

- Implemented functionality to save, retrieve, and remove jobs.
- Worked on backend API functionality for saved jobs.
- Implemented persistent storage of saved job IDs.
- Handled duplicate saved jobs and invalid requests.
- Debugged application startup and file-path issues.
- Tested the functionality through the browser.
- Ran the automated test suite and verified that all 10 tests passed.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/jobs?q=` | Retrieve and search jobs |
| POST | `/api/saved` | Save a job |
| GET | `/api/saved` | Retrieve saved jobs |
| DELETE | `/api/saved/:jobId` | Remove a saved job |

## Project Structure

```text
job-board-starter/
├── lib/
│   ├── jobs.js
│   └── saved-jobs.js
├── public/
├── test/
├── jobs.json
├── saved-jobs.json
├── package.json
├── server.js
└── README.md
```

## Getting Started

### Requirements

- Node.js 20 or newer
- Git (optional)

### Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
cd job-board-saved-jobs
```

### Run the application

```bash
npm start
```

Open the application in your browser:

http://localhost:3000

### Run tests

```bash
npm test
```

## What I Learned

Through this project, I gained practical experience with:

- Building and debugging backend functionality.
- Working with REST API endpoints.
- Reading and writing JSON data.
- Implementing persistent data storage.
- Handling errors and edge cases.
- Testing application functionality.
- Using Git for version control.

## Acknowledgement

This project was completed as part of an InsiderOne AI work sample. The original starter application and task structure are acknowledged. Job listings and company information are fictional.

---

**Project Status:** Completed and tested locally.