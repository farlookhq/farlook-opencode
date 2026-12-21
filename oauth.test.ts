import { test, spyOn, afterEach, mock } from "bun:test"
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { authorize, refresh, resource } from "./oauth.ts"

afterEach(() => mock.restore())
test("loopback checks state, binds the PKCE verifier and rotates the refresh token", async () => {
  const request = globalThis.fetch
  let challenge: string | null, redirect = ""
  spyOn(globalThis, "fetch").mockImplementation(Object.assign(async (url: RequestInfo | URL, init?: RequestInit) => {
    const body = init?.body
    if (url === "https://farlook.dev/oauth/register") {
      assert.equal(typeof body, "string")
      redirect = JSON.parse(String(body)).redirect_uris[0]
      return Response.json({ client_id: "test-client" })
    }
    assert.equal(url, "https://farlook.dev/oauth/token")
    assert.ok(body instanceof URLSearchParams)
    assert.equal(body.get("client_id"), "test-client")
    assert.equal(body.get("resource"), resource)
    if (body.get("grant_type") === "authorization_code") {
      assert.equal(body.get("redirect_uri"), redirect)
      assert.equal(body.get("code"), "test-code")
      assert.equal(createHash("sha256").update(body.get("code_verifier") ?? "").digest("base64url"), challenge)
      return Response.json({ access_token: "a", refresh_token: "b", expires_in: 3600 })
    }
    assert.equal(body.get("grant_type"), "refresh_token")
    assert.equal(body.get("refresh_token"), "b")
    return Response.json({ access_token: "c", refresh_token: "d", expires_in: 3600 })
  }, { preconnect: request.preconnect }))
  const login = await authorize()
  const query = new URL(login.url).searchParams
  challenge = query.get("code_challenge")
  assert.equal(query.get("code_challenge_method"), "S256")
  assert.equal(query.get("resource"), resource)
  assert.equal((await request(`${redirect}?state=wrong&code=test-code`)).status, 400)
  assert.equal((await request(`${redirect}?state=${query.get("state")}&code=test-code`)).status, 200)
  const first = await login.callback
  assert.equal(first.access, "a")
  const next = await refresh(first)
  assert.equal(next.access, "c")
  assert.equal(next.refresh, "d")
})
