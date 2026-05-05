import { notFound } from "next/navigation";
import Card from "@/components/shared/Card";
import BackButton from "@/components/shared/BackButton";

type Props = {
  params: Promise<{ id: string }>;
};

type Genre = {
  id: number;
  name: string;
};

type Video = {
  key: string;
  site: string;
  type: string;
};

type CastMember = {
  id: number;
  name: string;
  character?: string;
  profile_path?: string | null;
};

type Recommendation = {
  id: number;
  name: string;
  poster_path?: string | null;
  vote_average?: number;
  first_air_date?: string;
};

type Creator = {
  id: number;
  name: string;
};

type TVShow = {
  id: number;
  name: string;
  tagline?: string;
  overview?: string;
  backdrop_path?: string | null;
  poster_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  first_air_date?: string;
  episode_run_time?: number[];
  original_language?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  genres?: Genre[];
  created_by?: Creator[];
  videos?: {
    results?: Video[];
  };
  credits?: {
    cast?: CastMember[];
  };
  recommendations?: {
    results?: Recommendation[];
  };
};

async function getTV(id: string) {
  const res = await fetch(
    `https://api.themoviedb.org/3/tv/${id}?append_to_response=videos,credits,recommendations`,
    {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
      },
      next: { revalidate: 3600 },
    }
  );

  if (!res.ok) return null;

  return res.json() as Promise<TVShow>;
}

export default async function TVPage({ params }: Props) {
  const { id } = await params;
  const tv = await getTV(id);

  if (!tv) return notFound();

  const trailer = tv.videos?.results?.find(
    (vid) => vid.type === "Trailer" && vid.site === "YouTube"
  );
  const creator = tv.created_by?.[0];
  const runtime = tv.episode_run_time?.[0];

  return (
    <div className="text-white bg-black min-h-screen">

      {/* Hero */}
      <div
        className="relative w-full bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: tv.backdrop_path
            ? `url(https://image.tmdb.org/t/p/original${tv.backdrop_path})`
            : "none",
        }}
      >
        <div className="w-full h-full bg-black/65 backdrop-blur-sm">
          <BackButton />
          <div className="max-w-6xl mx-auto px-6 py-10">
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              <div className="w-full lg:w-[280px] shrink-0">
                {tv.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${tv.poster_path}`}
                    alt={tv.name}
                    className="w-full rounded-xl shadow-2xl shadow-black/80 object-cover"
                  />
                ) : (
                  <div className="w-full h-[380px] bg-gray-800 rounded-xl flex items-center justify-center text-gray-500 text-sm">
                    No Poster
                  </div>
                )}

                <div className="mt-4 space-y-2.5 text-sm">
                  <h1 className="text-xl font-bold leading-snug">{tv.name}</h1>

                  {tv.tagline && (
                    <p className="text-gray-400 italic text-xs">{tv.tagline}</p>
                  )}

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-yellow-400 font-semibold">
                      ⭐ {tv.vote_average?.toFixed(1)}
                    </span>
                    <span className="text-gray-400 text-xs">
                      ({tv.vote_count?.toLocaleString()} votes)
                    </span>
                  </div>

                  <p className="text-gray-300">
                    📅 {tv.first_air_date?.split("-")[0]}
                    {runtime ? (
                      <>
                        &nbsp;·&nbsp;
                        🕐 {runtime} min/ep
                      </>
                    ) : null}
                  </p>

                  <p className="text-gray-300">
                    📺 {tv.number_of_seasons} seasons · {tv.number_of_episodes} episodes
                  </p>

                  {tv.original_language && (
                    <p className="text-gray-300">
                      🌐 {tv.original_language.toUpperCase()}
                    </p>
                  )}

                  {creator && (
                    <p className="text-gray-300">
                      🎬 <span className="text-white font-medium">{creator.name}</span>
                    </p>
                  )}

                  {tv.genres?.length ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {tv.genres.map((g) => (
                        <span
                          key={g.id}
                          className="bg-white/10 border border-white/10 text-xs px-2 py-0.5 rounded-full text-gray-300"
                        >
                          {g.name}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex-1 w-full flex flex-col gap-4">
                {trailer ? (
                  <div className="w-full rounded-xl overflow-hidden shadow-2xl shadow-black/70 ring-1 ring-white/10">
                    <div className="aspect-video w-full">
                      <iframe
                        src={`https://www.youtube.com/embed/${trailer.key}?rel=0`}
                        className="w-full h-full"
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        title={`${tv.name} Trailer`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-full aspect-video rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500">
                    No trailer available
                  </div>
                )}

                {tv.overview && (
                  <p className="text-gray-300 leading-relaxed text-sm">
                    {tv.overview}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cast */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h2 className="text-xl font-bold mb-4">Cast</h2>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {tv.credits?.cast?.slice(0, 10).map((actor) => (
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

      {/* Recommendations */}
      {tv.recommendations?.results?.length ? (
        <div className="max-w-6xl mx-auto px-6 py-8">
          <h2 className="text-xl font-bold mb-4">You may also like</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {tv.recommendations.results.map((item) => (
              <Card
                key={item.id}
                id={item.id}
                title={item.name}
                poster={
                  item.poster_path
                    ? `https://image.tmdb.org/t/p/w300${item.poster_path}`
                    : null
                }
                type="tv"
                rating={item.vote_average}
                year={item.first_air_date?.split("-")[0]}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
