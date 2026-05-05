export async function getTrendingMovies() {
  const res = await fetch(
    "https://api.themoviedb.org/3/trending/movie/day",
    {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
      },
      next: { revalidate: 3600 }, // cache 1 hour
    }
  ).then(res => res.json());
console.log("Trending Movies:", res);
  return res.results;
}

export async function getTrendingTV() {
  const res = await fetch(
    "https://api.themoviedb.org/3/trending/tv/day",
    {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
      },
      next: { revalidate: 3600 },
    }
  ).then(res => res.json());

  return res.results;
}

export async function getTrendingAnime() {
  const res = await fetch(
    "https://api.jikan.moe/v4/top/anime?limit=10",
    {
      next: { revalidate: 3600 },
    }
  ).then(res => res.json());

  return res.data;
}