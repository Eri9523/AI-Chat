import { afterEach, describe, expect, it, vi } from "vitest";

import { login, sendMessage } from "../src/api/client";

const respond = (body: unknown, status = 200) =>
  vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));

afterEach(() => vi.unstubAllGlobals());

describe("api client", () => {
  it("posts credentials as JSON on login", async () => {
    const fetchMock = respond({ access_token: "a", refresh_token: "r", user: {} });
    vi.stubGlobal("fetch", fetchMock);

    const auth = await login("me@example.com", "secret");

    expect(auth.access_token).toBe("a");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:3001/api/auth/login");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ email: "me@example.com", password: "secret" });
  });

  it("sends the bearer token and encodes the conversation id", async () => {
    const fetchMock = respond({ id: "m1", conversation_id: "c/1", role: "assistant", content: "hi", created_at: "" });
    vi.stubGlobal("fetch", fetchMock);

    await sendMessage("tok", "c/1", "hello");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:3001/api/ai/conversations/c%2F1/messages");
    expect(init.headers.Authorization).toBe("Bearer tok");
  });

  it("throws the API error detail on failure", async () => {
    vi.stubGlobal("fetch", respond({ detail: "Invalid credentials" }, 401));

    await expect(login("me@example.com", "bad")).rejects.toThrow("Invalid credentials");
  });
});
