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

Make the key available to the OpenCode service. Run `/reload` and check `/mcps`.

<details>
<summary>Optional: configure the search provider</summary>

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
npm install --prefix ./farlook-opencode
```

Use `./farlook-opencode` as the package path in the configuration above.

</details>

## Connect your workspace

Create a [workspace key](https://farlook.dev/dashboard/keys) with `usage`, `search` and `extract` access.
Set it in the environment that launches OpenCode. For a Bash session:

```bash
read -rsp "Farlook API key: " FARLOOK_API_KEY
export FARLOOK_API_KEY
```

> [!TIP]
> Ask “How many Farlook credits do I have left?” to check your connection without spending credits.

## Try it

```text
/farlook Which Node.js versions introduced AbortSignal.any? Cite the API reference.
```

Look for v20.3.0 and v18.17.0 in the [Node.js reference](https://nodejs.org/api/globals.html#static-method-abortsignalanysignals).

## Web tools

The plugin connects to `https://farlook.dev/v1/mcp` over Streamable HTTP.
Farlook hosts the server. Only tools allowed by your workspace key appear.

| Tool | Use it to | Key scope |
| :--- | :--- | :--- |
| `search` | Find ranked sources and excerpts | `search` |
| `extract` | Read one public page as Markdown, HTML or text | `extract` |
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

- **401:** Check that OpenCode inherited `FARLOOK_API_KEY` and that the key is active.
- **Missing tool:** Compare your key scopes with the table above, then reconnect.
- **Duplicate tools:** Remove any redundant manual Farlook MCP connection.
- **Data:** Tool arguments, including search queries and URLs, are sent to Farlook.
  Keep secrets out of prompts, URLs and committed configuration.

</details>

**More from Farlook** &nbsp; [Claude Code](https://github.com/farlookhq/farlook-claude-code) · [Codex](https://github.com/farlookhq/farlook-codex) · [SDKs](https://farlook.dev/docs/sdks)
