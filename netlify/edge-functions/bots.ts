import type { Config } from "@netlify/edge-functions";
import agents from "../../agents.json" with { type: "json" };

/**
 * Blocks identified crawlers on every route, including Next image optimization
 * and API routes. This does not use geographic filtering, so the same rule is
 * applied to requests from any country.
 */
export default async (request: Request) => {
  const userAgent = request.headers.get("user-agent")?.toLowerCase() ?? "";
  const netlifyCategory = request.headers.get("netlify-agent-category") ?? "";

  const additionalBots = [
    "googlebot",
    "bingbot",
    "duckduckbot",
    "yandexbot",
    "baiduspider",
    "facebookexternalhit",
    "twitterbot",
    "linkedinbot",
    "slurp",
    "semrushbot",
    "ahrefsbot",
    "mj12bot",
    "dotbot",
    "petalbot",
    "gptbot",
    "oai-searchbot",
    "claudebot",
    "claude-web",
    "perplexitybot",
    "google-extended",
  ];

  const knownBots = [...agents, ...additionalBots];
  const hasKnownBotUserAgent = knownBots.some((bot) =>
    userAgent.includes(bot.toLowerCase()),
  );
  const isNetlifyCrawler = /^(crawler|tooling)(;|$)/i.test(netlifyCategory);

  if (hasKnownBotUserAgent || isNetlifyCrawler) {
    return new Response("Crawler access denied.", {
      status: 403,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  }
};

export const config: Config = {
  path: "/*",
};
