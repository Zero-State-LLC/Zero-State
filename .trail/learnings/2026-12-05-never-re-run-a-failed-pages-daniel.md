---
title: Never re-run a failed Pages deploy job; start a fresh run of the workflow instead
author: Daniel
date: 2026-12-05
branch: fix/mobile-qa-2
cost: { minutes: 725, tokens: 3871540 }
id: l-18525663
scope: repo
status: active
src: agent
touches:
  - CHANGELOG.md
  - docs/handoff/NEXT.md
  - home.css
  - marks-3d.js
  - pages.css
  - site.css
  - design.md
  - home.js
  - index.html
  - docs/decisions/2026-12-05-open-decisions.md
---

## Decided
When the GitHub Pages deploy fails, start a new run of the Pages workflow on main (it has workflow_dispatch) rather than re-running the failed job.

## Tried and ruled out
`gh run rerun <id> --failed` on a failed Pages run: the re-run's build step uploads a second artifact named github-pages into the same run, and deploy-pages then fails with "Multiple artifacts named github-pages were unexpectedly found". Every further re-run adds another, so that run can never succeed.

## Watch out
deploy-pages can also fail on GitHub's side with "Found 0 artifact(s)" right after a successful upload, or "Deployment failed, try again later" (Pages API status deployment_failed) while githubstatus.com still shows Pages operational. Check the artifact size against the last good run and the changed files before suspecting the site; if both look normal, wait a few minutes and dispatch again.

In the code: .github/workflows/pages.yml (push to main + workflow_dispatch, upload-pages-artifact@v5, deploy-pages@v5). Fresh run: `gh workflow run pages.yml --ref main`. Deployment status: `gh api repos/<owner>/<repo>/pages/deployments/<commit sha>`.
