# Local Sync Script to Committed Static Manifest for Vercel

Status: accepted

Folio must be accessible from any device on Vercel while sourcing changelogs, git histories, and icons from local repositories under `~/Documents/GitHub/` (including private repos and non-git projects like `spring-cleaning`). Rather than querying the GitHub API at runtime or provisioning a database, we run a local Node/TypeScript sync script (`npm run sync`) on macOS that parses all registered projects into a committed static manifest (`src/data/journal.json`) and copies icons into `public/icons/`, letting Vercel serve a zero-latency static site on every `git push`.

## Considered Options

- **GitHub API / Scheduled Action**: Requires every project to live on GitHub, needs Personal Access Token management for private repos, hits API rate limits when computing commit-session histories, and cannot ingest local-only folders without git remotes.
- **Database + Push Webhooks**: Unnecessary infrastructure overhead for a single-author personal journal that updates only when the author ships work.

## Consequences

- Fresh commits or changelog edits appear on the live Vercel site only after running `npm run sync` (or `npm run publish`) and pushing Folio.
- Local development (`npm run dev`) can invoke the sync script beforehand so local previews are always live.
- Every published Volume snapshot is version-controlled in Git, making the archive reproducible and fast to render statically.
