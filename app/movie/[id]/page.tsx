import { notFound } from "next/navigation";
import Card from "@/components/shared/Card";
import BackButton from "@/components/shared/BackButton";

type Props = {
  params: Promise<{ id: string }>;
};

async function getMovie(id: string) {
  const res = await fetch(
    `https://api.themoviedb.org/3/movie/${id}?append_to_response=videos,credits,recommendations`,
    {
      headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
      next: { revalidate: 3600 },
    }
  );
  if (!res.ok) return null;
  return res.json();
}

export default async function MoviePage({ params }: Props) {
  const { id } = await params;
  const movie = await getMovie(id);
  if (!movie) return notFound();

  const trailer = movie.videos?.results?.find(
    (vid: any) => vid.type === "Trailer" && vid.site === "YouTube"
  );

  const director = movie.credits?.crew?.find(
    (c: any) => c.job === "Director"
  );

  return (
    <div className="text-white bg-black min-h-screen">

      {/* ── GREEN BOX: Hero with backdrop as background ── */}
      <div
        className="relative w-full bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: movie.backdrop_path
            ? `url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`
            : "none",
        }}
      >
        {/* Dark overlay over the backdrop */}
        <div className="w-full h-full bg-black/65 backdrop-blur-sm">
          <BackButton />
          <div className="max-w-6xl mx-auto px-6 py-10">

            {/* ── Left + Right columns ── */}
            <div className="flex flex-col lg:flex-row gap-8 items-start">

              {/* ── RED BOX: Poster image + card details below ── */}
              <div className="w-full lg:w-[280px] shrink-0">

                {/* Poster image (the card image) */}
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    className="w-full rounded-xl shadow-2xl shadow-black/80 object-cover"
                  />
                ) : (
                  <div className="w-full h-[380px] bg-gray-800 rounded-xl flex items-center justify-center text-gray-500 text-sm">
                    No Poster
                  </div>
                )}

                {/* Card details — sit below the poster image */}
                <div className="mt-4 space-y-2.5 text-sm">
                  <h1 className="text-xl font-bold leading-snug">{movie.title}</h1>

                  {movie.tagline && (
                    <p className="text-gray-400 italic text-xs">{movie.tagline}</p>
                  )}

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-yellow-400 font-semibold">
                      ⭐ {movie.vote_average?.toFixed(1)}
                    </span>
                    <span className="text-gray-400 text-xs">
                      ({movie.vote_count?.toLocaleString()} votes)
                    </span>
                  </div>

                  <p className="text-gray-300">
                    📅 {movie.release_date?.split("-")[0]}
                    &nbsp;·&nbsp;
                    🕐 {movie.runtime} min
                  </p>

                  {movie.original_language && (
                    <p className="text-gray-300">
                      🌐 {movie.original_language.toUpperCase()}
                    </p>
                  )}

                  {director && (
                    <p className="text-gray-300">
                      🎬 <span className="text-white font-medium">{director.name}</span>
                    </p>
                  )}

                  {movie.genres?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {movie.genres.map((g: any) => (
                        <span
                          key={g.id}
                          className="bg-white/10 border border-white/10 text-xs px-2 py-0.5 rounded-full text-gray-300"
                        >
                          {g.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* ── PURPLE BOX: Trailer window ── */}
              <div className="flex-1 w-full flex flex-col gap-4">
                {trailer ? (
                  <div className="w-full rounded-xl overflow-hidden shadow-2xl shadow-black/70 ring-1 ring-white/10">
                    <div className="aspect-video w-full">
                      <iframe
                        src={`https://www.youtube.com/embed/${trailer.key}?rel=0`}
                        className="w-full h-full"
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        title={`${movie.title} Trailer`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-full aspect-video rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500">
                    No trailer available
                  </div>
                )}

                {/* Overview under trailer, still inside the right column */}
                {movie.overview && (
                  <p className="text-gray-300 leading-relaxed text-sm">
                    {movie.overview}
                  </p>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>
      {/* ── END HERO ── */}

      {/* ── BLACK BOX: Cast ── */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h2 className="text-xl font-bold mb-4">Cast</h2>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {movie.credits?.cast?.slice(0, 10).map((actor: any) => (
            <div key={actor.id} className="min-w-[120px]">
              {actor.profile_path ? (
                <img
                  src={`https://image.tmdb.org/t/p/w200${actor.profile_path}`}
                  className="rounded-md w-full"
                  alt={actor.name}
                />
              ) : (
                <div className="w-full h-[160px] bg-gray-800 rounded-md flex items-center justify-center text-gray-500 text-xs">
                  No Photo
                </div>
              )}
              <p className="text-sm mt-2 font-medium">{actor.name}</p>
              <p className="text-xs text-gray-400">{actor.character}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── BLACK BOX: Recommendations ── */}
      {movie.recommendations?.results?.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 py-8">
          <h2 className="text-xl font-bold mb-4">You may also like</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {movie.recommendations.results.map((item: any) => (
              <Card
                key={item.id}
                id={item.id}
                title={item.title}
                poster={
                  item.poster_path
                    ? `https://image.tmdb.org/t/p/w300${item.poster_path}`
                    : null
                }
                type="movie"
                rating={item.vote_average}
                year={item.release_date?.split("-")[0]}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
