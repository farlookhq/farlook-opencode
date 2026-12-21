import { createHash, randomBytes } from "node:crypto"
import { createServer } from "node:http"
import { once } from "node:events"
import { Integration } from "@opencode/plugin"

const issuer = "https://farlook.dev"
export const resource = `${issuer}/v1/mcp/oauth`
const random = () => randomBytes(32).toString("base64url")

async function post(path: string, body: URLSearchParams | Record<string, unknown>) {
  const response = await fetch(issuer + path, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(15000),
    ...(body instanceof URLSearchParams ? { body } : {
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }),
  })
  if (!response.ok) throw new Error(`Farlook sign-in failed (HTTP ${response.status}). Retry with /connect.`)
  return await response.json() as Record<string, unknown>
}

async function exchange(clientID: unknown, fields: Record<string, string>) {
  if (typeof clientID !== "string" || !clientID) throw new Error("Missing Farlook client. Sign in again with /connect.")
  const data = await post("/oauth/token", new URLSearchParams({ client_id: clientID, resource, ...fields }))
  if (typeof data.access_token !== "string" || !data.access_token || typeof data.refresh_token !== "string" ||
      !data.refresh_token || typeof data.expires_in !== "number" || !(data.expires_in > 0)) throw new Error("Invalid Farlook token response")
  return {
    type: "oauth" as const, methodID: Integration.MethodID.make("oauth"), metadata: { clientID },
    access: data.access_token, refresh: data.refresh_token, expires: Date.now() + data.expires_in * 1000,
  }
}

export function refresh(credential: { metadata?: Record<string, unknown>; refresh: string }) {
  return exchange(credential.metadata?.clientID, { grant_type: "refresh_token", refresh_token: credential.refresh })
}

export async function authorize() {
  const state = random()
  const verifier = random()
  const server = createServer()
  server.listen(0, "127.0.0.1")
  await once(server, "listening")
  const address = server.address()
  if (!address || typeof address === "string") {
    server.close()
    throw new Error("Missing OAuth callback address")
  }
  const redirect_uri = `http://127.0.0.1:${address.port}/callback`
  try {
    const { client_id } = await post("/oauth/register", {
      client_name: "Farlook for OpenCode", redirect_uris: [redirect_uri], token_endpoint_auth_method: "none",
    })
    if (typeof client_id !== "string" || !client_id) throw new Error("Failed to register Farlook client")
    const query = new URLSearchParams({
      client_id, redirect_uri, resource, state, response_type: "code", code_challenge_method: "S256",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    })
    const expiresAt = Date.now() + 600000
    const callback = new Promise<Awaited<ReturnType<typeof exchange>>>((resolve, reject) => {
      const timer = setTimeout(() => {
        server.close()
        reject(new Error("Farlook sign-in timed out"))
      }, 600000)
      let consumed = false
      server.on("request", async (req, res) => {
        res.setHeader("Cache-Control", "no-store")
        res.setHeader("Content-Type", "text/plain; charset=utf-8")
        const url = req.url ?? ""
        const params = new URLSearchParams(url.slice(url.indexOf("?") + 1))
        if (consumed || req.method !== "GET" || req.headers.host !== new URL(redirect_uri).host ||
            !url.startsWith("/callback?") || params.get("state") !== state) {
          res.writeHead(400).end("Invalid callback")
          return
        }
        consumed = true
        clearTimeout(timer)
        server.close()
        try {
          const code = params.get("code")
          if (!code || params.has("error")) throw new Error("Farlook sign-in cancelled")
          resolve(await exchange(client_id, { grant_type: "authorization_code", code, redirect_uri, code_verifier: verifier }))
          res.end("Farlook connected. Return to OpenCode.")
        } catch (error) {
          res.writeHead(400).end("Sign-in failed. Return to OpenCode.")
          reject(error)
        }
      })
    })
    return { mode: "auto" as const, url: `${issuer}/oauth/authorize?${query}`, callback, expiresAt,
      instructions: "Sign in and approve your Farlook workspace in the browser." }
  } catch (error) {
    server.close()
    throw error
  }
}
