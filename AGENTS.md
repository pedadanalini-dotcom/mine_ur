<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **One route, pages as state.** The whole story lives at `/`; its pages are states inside `src/components/RomanceExperience.tsx`, not separate routes. Why: the pages turn as one sequence and share the music player.
- **Media as CDN pointers.** Photos and the song are Lovable CDN assets; the repo keeps only `src/assets/*.asset.json` pointers, imported for their `url`. Why: keeps binary files out of git.
- **Story styles in `src/romance.css`.** The class-based styles carried over from the original site live there, imported by `src/styles.css`, which keeps the colour tokens. Why: the markup uses those class names, so the two must stay in step.
- **No backend.** A visitor's own song is kept only in their browser (`src/lib/song-storage.ts`). Why: the site has no accounts or saved data.
