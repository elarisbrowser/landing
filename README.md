# Elaris landing

Astro site. `pnpm dev` to run, `pnpm build` to build.

## Changelog (`/changelog`)

Entries come from two sources, merged and sorted newest first:

1. **GitHub Releases** of `elarisbrowser/elaris` (set in `src/config/site.ts`), fetched at build time.
   Drafts are skipped. Publish a release and rebuild the site; nothing else to edit.
2. **Manual entries**: add a Markdown file to `src/content/changelog/`, e.g. `0.2.0.md`:

   ```md
   ---
   version: "0.2.0"
   date: 2026-12-20
   title: Optional headline
   prerelease: false
   ---

   ### Added
   - Notes in plain Markdown
   ```

   A manual entry replaces the GitHub release with the same version, so you can rewrite any release's notes.

### Automating rebuilds

The site is static, so new releases appear after a rebuild. `.github/workflows/rebuild-on-release.yml`
calls a deploy hook (secret `DEPLOY_HOOK_URL`) daily and on demand. For instant updates, add this to a
workflow in the `elaris` repo, using a token that can access this repo:

```yaml
on:
  release:
    types: [published, edited]
jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - run: >
          curl -X POST -H "Authorization: Bearer ${{ secrets.LANDING_DISPATCH_TOKEN }}"
          -H "Accept: application/vnd.github+json"
          https://api.github.com/repos/elarisbrowser/landing/dispatches
          -d '{"event_type":"release-published"}'
```

Optional: set `GITHUB_TOKEN` in the build environment to avoid GitHub API rate limits.
