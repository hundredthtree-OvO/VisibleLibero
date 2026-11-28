# VisibleLibero

**See what a LIBERO task looks like, from instruction to completion.**

VisibleLibero is an English-language visual guide to robotics manipulation tasks. It pairs each original task instruction with a plain-English explanation and a successful execution video, making the task easier to understand at a glance.

## Explore the website

### [Open VisibleLibero →](https://hundredthtree-ovo.github.io/VisibleLibero/)

No installation or account is required to browse the gallery.

- [Explore all 20 tasks](https://hundredthtree-ovo.github.io/VisibleLibero/#explore)
- [Browse LIBERO-Object](https://hundredthtree-ovo.github.io/VisibleLibero/?suite=object#explore)
- [Browse LIBERO-Spatial](https://hundredthtree-ovo.github.io/VisibleLibero/?suite=spatial#explore)
- [Open an example task: Milk](https://hundredthtree-ovo.github.io/VisibleLibero/?suite=object&task=object-07)

## What is included?

The current collection covers **20 tasks across two LIBERO suites**, with one successful video for every task.

| Suite | Tasks | What changes | Shared goal |
| --- | --- | --- | --- |
| LIBERO-Object | 10 | The grocery item specified in the instruction | Pick up the target item and place it inside the basket |
| LIBERO-Spatial | 10 | The spatial relationship that identifies the target black bowl | Pick up the target bowl and place it on the plate |

Every task includes:

- The original English instruction.
- A plain-English explanation of the target and goal.
- A video with workspace and wrist camera views side by side.
- A descriptive title, task number, and object or spatial-relation tag.

The gallery is intended to help visitors understand the tasks. A single successful video illustrates completion and does not establish a task's difficulty or an overall success rate.

## How to use the gallery

1. Choose **All tasks**, **Object**, or **Spatial**.
2. Search by an object, a spatial relation, or words from an instruction. Search and suite filters work together.
3. Click **Watch task** or **Explore task** to open the video and task details.
4. Use the video controls to pause, seek, or enter fullscreen.
5. Use **Previous / Next** to move through the current filtered results.

The layout adapts to desktop and mobile screens. Videos play after a click; opening a shared task link shows its details without starting playback.

| Shortcut | Action |
| --- | --- |
| `/` | Focus the task search |
| `←` / `→` | Browse tasks while the dialog is open and focus is outside the video controls |
| `Esc` | Close the task dialog |

**Share a task:** open a task, then copy the browser address. The URL keeps the selected suite, search query, and task so another visitor can open the same view.

## Run locally

Requires **Node.js 22 or newer** and Git. No package installation is needed.

```sh
 git clone https://github.com/hundredthtree-OvO/VisibleLibero.git
 cd VisibleLibero
 npm run dev
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). Use the local HTTP server rather than opening `index.html` directly, so the browser can load the task collection.

## Validate and build

```sh
npm run check
npm run build
```

The build produces a standalone static website in `dist/`. Styles, scripts, fonts, posters, and videos are served locally with the site; the page does not require external font services, script CDNs, analytics, or a backend.

## Project structure

```text
.github/workflows/pages.yml   GitHub Pages deployment workflow
app.js                       Filtering, search, task dialog, and playback
index.html                   Page structure and static content
styles.css                   Responsive layout and visual styles
data/tasks.json              Task instructions, explanations, and media paths
posters/                     Video thumbnail images
videos/                      Task videos
scripts/                     Local preview, validation, build, and media utilities
```

Task numbers use **0–9 within each suite**. Task content is kept in `data/tasks.json` separately from the interface, making it easier to add more collections later.

## Deployment

The website is hosted on **GitHub Pages**:

**[https://hundredthtree-ovo.github.io/VisibleLibero/](https://hundredthtree-ovo.github.io/VisibleLibero/)**

Pushing changes to `main` triggers the [Deploy GitHub Pages workflow](https://github.com/hundredthtree-OvO/VisibleLibero/actions/workflows/pages.yml), which validates the task collection, builds the static site, and publishes `dist/`. Deployment progress and logs are available under the repository's **Actions** tab.

For a fork, enable **Settings → Pages → Build and deployment → Source: GitHub Actions** and update the website links in this README to match the new repository.

## About LIBERO

LIBERO is a benchmark for studying knowledge transfer in robotic manipulation. Its tasks pair language instructions with simulated scenes and goals. VisibleLibero currently focuses on the Object and Spatial suites.

- [LIBERO project website](https://libero-project.github.io/)
- [LIBERO benchmark repository](https://github.com/Lifelong-Robot-Learning/LIBERO)
