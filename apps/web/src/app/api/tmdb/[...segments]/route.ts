import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const tmdbBaseUrl = "https://api.themoviedb.org/3";
const movieLists = new Set(["now_playing", "popular", "upcoming"]);

function readDevelopmentEnv(): Record<string, string> {
  if (process.env.NODE_ENV !== "development") return {};

  const envPath = path.resolve(process.cwd(), "..", "..", ".env");
  if (!existsSync(envPath)) return {};
  const contents = readFileSync(envPath, "utf8");

  return Object.fromEntries(
    contents.split(/\r?\n/).flatMap((line) => {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!match) return [];

      let value = match[2].trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      } else {
        value = value.replace(/\s+#.*$/, "").trim();
      }
      return [[match[1], value]];
    }),
  );
}

function getCredentials(env: Record<string, string>) {
  const accessToken =
    process.env.TMDB_API_READ_ACCESS_TOKEN ||
    process.env.API_Read_Access_Token ||
    env.TMDB_API_READ_ACCESS_TOKEN ||
    env.API_Read_Access_Token;
  if (accessToken) return { bearerToken: accessToken.replace(/^Bearer\s+/i, ""), apiKey: "" };

  const apiKey = process.env.TMDB_API_KEY || env.TMDB_API_KEY;
  if (apiKey) return { bearerToken: "", apiKey };

  const legacyApi = process.env.TMDB_Api || env.TMDB_Api;
  if (!legacyApi) return { bearerToken: "", apiKey: "" };
  if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(legacyApi)) {
    return { bearerToken: legacyApi.replace(/^Bearer\s+/i, ""), apiKey: "" };
  }
  return { bearerToken: "", apiKey: legacyApi };
}

function isAllowedPath(segments: string[], query: URLSearchParams): boolean {
  if (segments.length === 2 && segments[0] === "movie" && movieLists.has(segments[1])) return true;
  if (segments.length === 2 && segments[0] === "search" && segments[1] === "movie") {
    return Boolean(query.get("query")?.trim());
  }
  if (segments.length === 3 && segments[0] === "genre" && segments[1] === "movie" && segments[2] === "list") return true;
  if (segments.length === 2 && segments[0] === "movie" && /^\d+$/.test(segments[1])) return true;
  return (
    segments.length === 3 &&
    segments[0] === "movie" &&
    /^\d+$/.test(segments[1]) &&
    segments[2] === "videos"
  );
}

export async function GET(
  request: NextRequest,
  context: { params: { segments: string[] } },
) {
  const segments = context.params.segments ?? [];
  const requestUrl = new URL(request.url);
  if (!isAllowedPath(segments, requestUrl.searchParams)) {
    return NextResponse.json({ error: "Unsupported TMDB request." }, { status: 404 });
  }

  const credentials = getCredentials(readDevelopmentEnv());
  if (!credentials.bearerToken && !credentials.apiKey) {
    return NextResponse.json(
      { error: "TMDB is not configured. Set a server-side TMDB access token or API key." },
      { status: 503 },
    );
  }

  const tmdbUrl = new URL(`${tmdbBaseUrl}/${segments.join("/")}`);
  const page = Number(requestUrl.searchParams.get("page") ?? "1");
  if (!Number.isInteger(page) || page < 1 || page > 500) {
    return NextResponse.json({ error: "Page must be between 1 and 500." }, { status: 400 });
  }
  tmdbUrl.searchParams.set("language", "en-US");
  if (segments[0] === "search") {
    const query = requestUrl.searchParams.get("query")?.trim() ?? "";
    if (query.length > 100) {
      return NextResponse.json({ error: "Search query must be 100 characters or fewer." }, { status: 400 });
    }
    tmdbUrl.searchParams.set("query", query);
    tmdbUrl.searchParams.set("include_adult", "false");
    tmdbUrl.searchParams.set("page", String(page));
  } else if (segments[segments.length - 1] !== "list" && movieLists.has(segments[1] ?? "")) {
    tmdbUrl.searchParams.set("page", String(page));
  }
  if (credentials.apiKey) tmdbUrl.searchParams.set("api_key", credentials.apiKey);

  try {
    const response = await fetch(tmdbUrl, {
      headers: credentials.bearerToken
        ? { Authorization: `Bearer ${credentials.bearerToken}`, accept: "application/json" }
        : { accept: "application/json" },
      next: { revalidate: segments[0] === "search" ? 300 : 1800 },
    });
    if (!response.ok) {
      return NextResponse.json(
        { error: "TMDB could not complete the request.", upstreamStatus: response.status },
        { status: 502 },
      );
    }
    return NextResponse.json(await response.json());
  } catch {
    return NextResponse.json({ error: "TMDB is temporarily unavailable." }, { status: 502 });
  }
}
