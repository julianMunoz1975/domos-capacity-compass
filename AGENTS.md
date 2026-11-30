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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Application architecture

- Keep all mutations, role checks, capacity rules and snapshot validation in the pure local engine; UI controls must not be the only enforcement.
- Existing-student forms submit proposals for non-auditor profiles, and the engine rejects direct Operation edits; this keeps approval mandatory even outside the UI.
- Persist a validated snapshot atomically before updating React state; failed writes keep both prior state and the form draft.
- Shared context accesses browser storage only through the guarded typed adapter after hydration or in handlers; this prevents SSR access and surfaces failures before state changes. Leaf routes expose individual page metadata and share the application shell.
- Demo reset delegates to the engine's validated reviewer-only restore; this preserves the same atomic persistence and permission checks as JSON restoration.
- Derive occupied seats exclusively from enrolled students and reconcile them against source events; never apply pending adjustments to live counters.
