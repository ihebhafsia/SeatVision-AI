import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "@/app/api/tmdb/[...segments]/route";

describe("TMDB proxy route", () => {
  const originalToken = process.env.TMDB_API_READ_ACCESS_TOKEN;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    process.env.TMDB_API_READ_ACCESS_TOKEN = "unit-test-secret";
    fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ results: [{ id: 42, title: "Test" }] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    if (originalToken === undefined) {
      delete process.env.TMDB_API_READ_ACCESS_TOKEN;
    } else {
      process.env.TMDB_API_READ_ACCESS_TOKEN = originalToken;
    }
    vi.unstubAllGlobals();
  });

  it("uses the server-only bearer token and does not expose it in the response", async () => {
    const request = new NextRequest("http://localhost/api/tmdb/movie/popular?page=2");
    const response = await GET(request, { params: { segments: ["movie", "popular"] } });
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain('"title":"Test"');
    expect(body).not.toContain("unit-test-secret");
    expect(fetchMock).toHaveBeenCalledOnce();
    const [upstreamUrl, init] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(upstreamUrl.searchParams.get("page")).toBe("2");
    expect(upstreamUrl.searchParams.has("api_key")).toBe(false);
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer unit-test-secret");
  });

  it("rejects paths outside the TMDB allowlist", async () => {
    const request = new NextRequest("http://localhost/api/tmdb/account");
    const response = await GET(request, { params: { segments: ["account"] } });

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Unsupported TMDB request." });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
