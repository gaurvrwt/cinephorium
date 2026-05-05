import Search from "@/components/Search";
import Navbar from "@/components/Navbar";
import Row from "@/components/Row";
 import { getTrendingAnime,getTrendingMovies,getTrendingTV } from "@/lib/homeData";

export default async function Home() {
  const [movies, tv, anime] = await Promise.all([
    getTrendingMovies(),
    getTrendingTV(),
    getTrendingAnime(),
  ]);

  return (
    <div>
      <Navbar />

      <div className="p-6">
        <Search />

        <Row title="🔥 Trending Movies" data={movies} type="movie" />
        <Row title="📺 Trending TV Shows" data={tv} type="tvshows" />
        <Row title="🍥 Trending Anime" data={anime} type="anime" />
      </div>
    </div>
  );
}