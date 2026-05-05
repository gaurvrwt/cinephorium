const BASE_URL = "https://api.themoviedb.org/3";

export async function getMovie(id: string) {
  const res = await fetch(`${BASE_URL}/movie/${id}`, {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
    },
    next: { revalidate: 60 },
  });

  return res.json();
}

export async function getTrending() {
  const res = await fetch(`${BASE_URL}/trending/all/day`, {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
    },
    next: { revalidate: 60 },
  });

  return res.json();
}