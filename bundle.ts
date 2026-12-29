// Run after `bun run build` with the Claude Code and Codex checkouts alongside this repo.
import { mkdir } from "node:fs/promises"
import { join } from "node:path"

const root = import.meta.dir
const out = join(root, "dist")
const claude = join(root, "../farlook-claude-code")
const codex = join(root, "../farlook-codex")
const files: Record<string, Uint8Array> = {}
const skills: Record<string, Uint8Array> = {}

async function add(dir: string, path: string) {
  const bytes = await Bun.file(join(dir, path)).bytes()
  if (!bytes.length) throw Error(`Empty ${path}`)
  files[`farlook-plugins/${path}`] = bytes
  return bytes
}
await add(claude, ".claude-plugin/marketplace.json")
await add(codex, ".agents/plugins/marketplace.json")
for (const plugin of ["farlook", "farlook-guest"]) {
  await add(claude, `${plugin}/.claude-plugin/plugin.json`)
  await add(codex, `${plugin}/.codex-plugin/plugin.json`)
  await add(codex, `${plugin}/codex-mcp.json`)
  for (const name of plugin === "farlook" ? ["web", "compare-pages", "extract-record", "rewind", "data"] : ["web"]) {
    const path = `${plugin}/skills/${name}/SKILL.md`
    const bytes = await add(claude, path)
    if (!Buffer.from(bytes).equals(await Bun.file(join(codex, path)).bytes())) throw Error(`Skill mismatch: ${path}`)
    if (plugin === "farlook") skills[`${name}/SKILL.md`] = bytes
  }
}
const manifest = await Bun.file(join(root, "package.json")).json()
const { name, version, type, dependencies } = manifest
files["farlook-plugins/opencode/package.json"] = new TextEncoder().encode(JSON.stringify({
  name, version, type, dependencies, exports: { ".": "./index.js" },
}))
files["farlook-plugins/opencode/index.js"] = await Bun.file(join(out, "index.js")).bytes()
await mkdir(out, { recursive: true })
for (const [archive, entries] of [["plugins", files], ["skills", skills]] as const) {
  await Bun.write(join(out, `farlook-${archive}.tar.gz`), Bun.gzipSync(await new Bun.Archive(entries).bytes()))
}
