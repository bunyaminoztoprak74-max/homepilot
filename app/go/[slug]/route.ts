import { NextResponse } from "next/server";
import { buildBluettiCjUrl } from "@/lib/bluettiAffiliates";

const BOT_PATTERN = /bot|crawl|spider|slurp|preview|fetch|feedfetcher|monitor|checker|validator|headless/i;

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (BOT_PATTERN.test(request.headers.get("user-agent") ?? "")) {
    return new NextResponse(
      `<!doctype html><html><head><meta name="robots" content="noindex,nofollow"><title>${slug}</title></head><body><p>Affiliate redirect disabled for automated crawlers.</p></body></html>`,
      { status: 200, headers: { "content-type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" } }
    );
  }

  const url = new URL(request.url);
  const srcParam = url.searchParams.get("src") ?? "";
  const forceUsStore = url.searchParams.get("store") === "us";
  const referer = (request.headers.get("referer") ?? "").toLowerCase();
  const countryCode = request.headers.get("x-vercel-ip-country") ?? "US";

  // Route web calculator clicks via Website PID (101761537) and direct YouTube description clicks via GridSpec Lab YouTube PID (101930704)
  const isCalculatorClick =
    srcParam === "calc" || referer.includes("homepilot-iota.vercel.app");

  const target = buildBluettiCjUrl(slug, isCalculatorClick, countryCode, forceUsStore);

  return NextResponse.redirect(target, {
    status: 302,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}
