<p align="center">
  <a href="https://farlook.dev"><img src="https://raw.githubusercontent.com/farlookhq/farlook-opencode/main/banner.png" width="100%" alt="Farlook for OpenCode"></a>
</p>

<p align="center">Search from the native web search provider or run <code>/farlook</code> for a cited answer.</p>

<p align="center">
  <strong>OpenCode v2</strong> &nbsp;·&nbsp; <a href="#install">Install</a> &nbsp;·&nbsp; <a href="#try-it">Example</a> &nbsp;·&nbsp; <a href="#web-tools">Tools</a> &nbsp;·&nbsp; <a href="https://farlook.dev/docs">API docs</a> &nbsp;·&nbsp; <a href="https://github.com/farlookhq/farlook-opencode/issues">Issues</a>
</p>

## Install

```bash
opencode plugin add @farlook/opencode
```

Run `/reload`. New installations start with guest search and Markdown previews.
Run `/connect` → **Farlook** → **Sign in with Farlook** to use workspace tools.
An existing manual `farlook` connection remains in use until you sign in through `/connect`.

Select the matching Data permission during sign-in (`social` for Social). Try
`/farlook-data List my categories and show the inputs and price for twitter.search`.
The command discovers methods from workspace MCP. Catalog reads are free.
Calling a method can spend credits per page. Guest mode has no Data access.

<details>
<summary>Optional: configure the search provider</summary>

The separate REST search provider requires `FARLOOK_API_KEY` in the OpenCode service environment.
When set, new MCP entries also use this key at `https://farlook.dev/v1/mcp`.
Edit the installed entry in `opencode.json` to use Farlook for built-in web search:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    {
      "package": "@farlook/opencode",
      "options": { "defaultSearch": true }
    }
  ]
}
```

The provider requests five results per search. An existing `farlook` MCP entry is preserved.

</details>

<details>
<summary>Install from GitHub instead</summary>

```bash
git clone https://github.com/farlookhq/farlook-opencode.git
bun install --cwd ./farlook-opencode
bun run --cwd ./farlook-opencode build
```

Use `./farlook-opencode` as the package path in the configuration above.

</details>

## Connect your workspace

Sign in through your browser and approve a workspace for 30 days as an owner or admin.
Revoke access under [API keys](https://farlook.dev/dashboard/keys).
Guest mode allows five searches and five Markdown previews per IP per rolling 24 hours.
For manual API keys, see [direct MCP](https://farlook.dev/mcp).

> [!TIP]
> Ask “How many Farlook credits do I have left?” to check your connection without spending credits.

## Try it

```text
/farlook Which Node.js versions introduced AbortSignal.any? Cite the API reference.
```

Look for v20.3.0 and v18.17.0 in the [Node.js reference](https://nodejs.org/api/globals.html#static-method-abortsignalanysignals).

## Compare two dates

With workspace `extract` access, run this command in v1.3.0:

```text
/farlook-rewind Compare https://www.php.net/ on 2026-12-01 and 2026-12-24. Quote the changed release link.
```

The two dates are UTC cutoffs. Check the actual capture times. A comparison costs two credits.
You can also use the [compiled v1.3.0 package](https://github.com/farlookhq/farlook-opencode/releases/download/v1.3.0/farlook-opencode-1.3.0.tgz) from GitHub Releases.

## Web tools

Workspace sign-in uses `https://farlook.dev/v1/mcp/oauth` over Streamable HTTP.
Guest access uses `https://farlook.dev/v1/mcp` without credentials.
Only tools allowed by the granted permissions appear.

| Tool | Use it to | Scope |
| :--- | :--- | :--- |
| `search` | Find ranked sources and excerpts | `search` |
| `extract` | Read one public page as Markdown, HTML or text | `extract` |
| `rewind` | Read a capture, list dates or compare two archived versions | `extract` |
| `contents` | Retrieve up to 10 archived URLs with `snapshotAsOf` | `extract` |
| `batch_extract` | Read a list of known URLs | `extract` |
| `map` | Discover URLs on a site | `map` |
| `crawl` | Collect a bounded set of pages | `crawl` |
| `research` | Generate a report with citations | `research` |
| `job_status` | Retrieve background results | `jobs` |
| `usage` | Check remaining credits | `usage` |

Batch extraction, mapping, crawling and research return a job ID. Save it and
use `job_status` to resume. [Standard API pricing](https://farlook.dev/pricing) applies.

<details>
<summary><strong>Connection and privacy</strong></summary>

- **401:** Sign in again through OpenCode, or check your key if using manual authentication.
- **Missing tool:** Compare your granted scopes with the table above, then reconnect.
- **Duplicate tools:** Remove any redundant manual Farlook MCP connection.
- **Data:** Tool arguments, including search queries and URLs, are sent to Farlook.
  Keep secrets out of prompts, URLs and committed configuration.

</details>

**More from Farlook** &nbsp; [Claude Code](https://github.com/farlookhq/farlook-claude-code) · [Codex](https://github.com/farlookhq/farlook-codex) · [SDKs](https://farlook.dev/docs/sdks)
