import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json({ results: [] });
  }

  async function searchTMDB(query: string) {
    const res = await fetch(
      `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(query)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
        },
        next: { revalidate: 60 },
      }
    ).then(res => res.json());

    return res.results.map((item: any) => ({
      id: item.id,
      title: item.title || item.name,
      poster: item.poster_path
        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
        : null,
      type: item.media_type,
      score: item.popularity || 0,
      source: "tmdb",
    }));
  }

  async function searchJikan(query: string) {
    const res = await fetch(
      `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=10`,
      {
        next: { revalidate: 60 },
      }
    ).then(res => res.json());

    return res.data.map((anime: any) => ({
      id: anime.mal_id,
      title: anime.title,
      poster: anime.images?.jpg?.image_url,
      type: "anime",
      score: anime.popularity || anime.score || 0,
      source: "jikan",
    }));
  }

  function rankResults(query: string, items: any[]) {
    const q = query.toLowerCase();

    return items
      .map(item => {
        let score = item.score || 0;
        const title = item.title?.toLowerCase() || "";

        if (title === q) score += 1000;
        if (title.startsWith(q)) score += 500;
        if (title.includes(q)) score += 200;

        return { ...item, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);
  }

  const [tmdbResults, animeResults] = await Promise.all([
    searchTMDB(query),
    searchJikan(query),
  ]);

  const results = rankResults(query, [
    ...tmdbResults,
    ...animeResults,
  ]);

  return NextResponse.json({ results });
}