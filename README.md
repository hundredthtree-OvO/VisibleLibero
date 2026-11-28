# Robot Task Gallery

A public, English-language visual guide to LIBERO-Object and LIBERO-Spatial. Explore 20 tasks through original instructions, plain-English explanations, and click-to-play videos. The website does not display video source or model information.

## Preview locally

Requires Node.js 22 or newer. No dependency installation is needed.

```sh
npm run dev
```

Open http://127.0.0.1:4173. Serve the site over HTTP; opening index.html directly cannot load the task JSON reliably.

## Check and build

```sh
npm run check
npm run build
```

The `dist/` folder is a standalone static website. All fonts, styles, scripts, posters, and videos are local; there are no analytics or third-party runtime requests.

## Deploy on GitHub Pages

1. Put this project in a GitHub repository with a `main` branch.
2. Under **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source.
3. Push to `main` or run the **Deploy GitHub Pages** workflow manually.

The included workflow checks the collection, builds only public website files, and deploys `dist/`. Relative asset paths work under a repository subpath such as `https://owner.github.io/robot-task-gallery/`. Repository: https://github.com/hundredthtree-OvO/VisibleLibero. GitHub Pages is configured to use this workflow.

## Content

- `data/tasks.json`: task IDs, suite, original English instruction, explanation, focus, media paths, and duration.
- `videos/`: one video per task, showing workspace and wrist cameras side by side.
- `posters/`: initial-frame video thumbnails.
- `index.html`, `styles.css`, `app.js`: layout, responsive styling, and interactions.

Suite filters and keyword search combine. Search matches individual words across instructions and explanations. Press `/` to focus search. Open a task to play, seek, or use native fullscreen. Use **Previous / Next** or arrow keys to browse the current results, and **Esc** to close. The current filters and task are reflected in the URL for sharing; opening a shared task link does not autoplay.

Task numbers follow the initial collection's 0–9 indexing. Videos illustrate successful task completion; the page is a task guide rather than a performance leaderboard.

## Rebuild media from local results

Optional: Python, Pillow, ffmpeg, and ffprobe are needed only for rebuilding media, not running or deploying the website.

```sh
python scripts/prepare_assets.py /path/to/evaluation-results
```

The input directory should contain `object/summary.json`, `spatial/summary.json`, and each suite's `videos/taskXX_trialYY.mp4`. The script selects the first successful trial for each task and generates public media plus local `.qa/` review sheets. Review the selected clips after regeneration.

LIBERO reference: https://libero-project.github.io/
