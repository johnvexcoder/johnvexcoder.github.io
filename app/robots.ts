import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/lib/site";

export const dynamic = "force-static";

/**
 * Crawlers that only collect text to train models. Blocking them does not affect any search product.
 * Search crawlers and the fetchers that act for a person asking a question (Googlebot, bingbot,
 * OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Claude-User, Applebot, DuckAssistBot)
 * are not listed and stay allowed by the first rule.
 *
 * Deliberately NOT listed: Google-Extended. Google documents that it also governs grounding in the
 * Gemini app, so blocking it can reduce citations there. Add it here to opt out of Gemini training too.
 * "__usage_ai-training" is the shared opt-out token Microsoft honours from February 2027.
 */
export const trainingCrawlers = ["GPTBot", "ClaudeBot", "Applebot-Extended", "Meta-ExternalAgent", "CCBot", "Bytespider", "__usage_ai-training"];

export default function robots(): MetadataRoute.Robots {
  if (!site.indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: trainingCrawlers, disallow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
