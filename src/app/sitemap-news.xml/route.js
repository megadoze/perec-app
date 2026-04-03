import { getNewsSitemap } from "@/lib/getNewsSitemap";

export async function GET() {
  const xml = await getNewsSitemap();

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
    },
  });
}