import { notFound } from "next/navigation";
import Card from "@/components/shared/Card";
import BackButton from "@/components/shared/BackButton";

type Props = {
  params: Promise<{ id: string }>;
};

type AnimeGenre = {
  mal_id: number;
  name: string;
};

type AnimeStudio = {
  mal_id: number;
  name: string;
};

type Anime = {
  mal_id: number;
  title: string;
  title_english?: string | null;
  synopsis?: string | null;
  score?: number | null;
  scored_by?: number | null;
  year?: number | null;
  episodes?: number | null;
  duration?: string | null;
  status?: string | null;
  rating?: string | null;
  trailer?: {
    youtube_id?: string | null;
  };
  images?: {
    jpg?: {
      image_url?: string;
      large_image_url?: string;
    };
  };
  genres?: AnimeGenre[];
  studios?: AnimeStudio[];
};

type AnimeCharacter = {
  character: {
    mal_id: number;
    name: string;
    images?: {
      jpg?: {
        image_url?: string;
      };
    };
  };
  role?: string;
};

type AnimeRecommendation = {
  entry: {
    mal_id: number;
    title: string;
    images?: {
      jpg?: {
        image_url?: string;
      };
    };
  };
};

// ---------------- API FUNCTIONS ----------------

async function getAnime(id: string) {
  const res = await fetch(`https://api.jikan.moe/v4/anime/${id}`, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) return null;

  const data = (await res.json()) as { data?: Anime };
  return data.data ?? null;
}

async function getAnimeCharacters(id: string) {
  const res = await fetch(
    `https://api.jikan.moe/v4/anime/${id}/characters`,
    {
      next: { revalidate: 3600 },
    }
  );

  if (!res.ok) return [];

  const data = (await res.json()) as { data?: AnimeCharacter[] };
  return data.data ?? [];
}

async function getAnimeRecommendations(id: string) {
  const res = await fetch(
    `https://api.jikan.moe/v4/anime/${id}/recommendations`,
    {
      next: { revalidate: 3600 },
    }
  );

  if (!res.ok) return [];

  const data = (await res.json()) as { data?: AnimeRecommendation[] };
  return data.data ?? [];
}

// 🔥 NEW: YouTube fallback
async function getYouTubeTrailer(title: string) {
  const API_KEY = process.env.YOUTUBE_API_KEY;

  if (!API_KEY) return null;

  const query = encodeURIComponent(`${title} official anime trailer`);

  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&key=${API_KEY}&maxResults=1&type=video`,
    { next: { revalidate: 86400 } }
  );

  if (!res.ok) return null;

  const data = await res.json();

  return data.items?.[0]?.id?.videoId ?? null;
}

// ---------------- PAGE ----------------

export default async function AnimePage({ params }: Props) {
  const { id } = await params;

  const [anime, characters, recommendations] = await Promise.all([
    getAnime(id),
    getAnimeCharacters(id),
    getAnimeRecommendations(id),
  ]);

  if (!anime) return notFound();

  const poster =
    anime.images?.jpg?.large_image_url ||
    anime.images?.jpg?.image_url;

  const studio = anime.studios?.[0];

  // 🔥 NEW: Trailer fallback logic
  let trailerId = anime.trailer?.youtube_id ?? null;

  if (!trailerId) {
    trailerId = await getYouTubeTrailer(
      anime.title_english || anime.title
    );
  }

  const isOfficial = !!anime.trailer?.youtube_id;

  return (
    <div className="text-white bg-black min-h-screen">
      {/* Hero */}
      <div
        className="relative w-full bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: poster ? `url(${poster})` : "none",
        }}
      >
        <div className="w-full h-full bg-black/75 backdrop-blur-sm">
          <BackButton />
          <div className="max-w-6xl mx-auto px-6 py-10">
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              <div className="w-full lg:w-70 shrink-0">
                {poster ? (
                  <img
                    src={poster}
                    alt={anime.title}
                    className="w-full rounded-xl shadow-2xl shadow-black/80 object-cover"
                  />
                ) : (
                  <div className="w-full h-95 bg-gray-800 rounded-xl flex items-center justify-center text-gray-500 text-sm">
                    No Poster
                  </div>
                )}

                <div className="mt-4 space-y-2.5 text-sm">
                  <h1 className="text-xl font-bold leading-snug">
                    {anime.title}
                  </h1>

                  {anime.title_english &&
                    anime.title_english !== anime.title && (
                      <p className="text-gray-400 italic text-xs">
                        {anime.title_english}
                      </p>
                    )}

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-yellow-400 font-semibold">
                      ⭐ {anime.score?.toFixed(1) || "N/A"}
                    </span>
                    {anime.scored_by ? (
                      <span className="text-gray-400 text-xs">
                        ({anime.scored_by.toLocaleString()} votes)
                      </span>
                    ) : null}
                  </div>

                  <p className="text-gray-300">
                    📅 {anime.year || "N/A"}
                    {anime.episodes && (
                      <>
                        &nbsp;·&nbsp;📺 {anime.episodes} eps
                      </>
                    )}
                  </p>

                  {anime.duration && (
                    <p className="text-gray-300">
                      🕐 {anime.duration}
                    </p>
                  )}

                  {anime.status && (
                    <p className="text-gray-300">
                      📌 {anime.status}
                    </p>
                  )}

                  {studio && (
                    <p className="text-gray-300">
                      🎬{" "}
                      <span className="text-white font-medium">
                        {studio.name}
                      </span>
                    </p>
                  )}

                  {anime.genres?.length ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {anime.genres.map((g) => (
                        <span
                          key={g.mal_id}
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
                {trailerId ? (
                  <div className="w-full rounded-xl overflow-hidden shadow-2xl shadow-black/70 ring-1 ring-white/10">
                    <div className="aspect-video w-full">
                      <iframe
                        src={`https://www.youtube.com/embed/${trailerId}?rel=0`}
                        className="w-full h-full"
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        title={`${anime.title} ${
                          isOfficial ? "Trailer" : "Video"
                        }`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-full aspect-video rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500">
                    No trailer available
                  </div>
                )}

                {anime.synopsis && (
                  <p className="text-gray-300 leading-relaxed text-sm">
                    {anime.synopsis}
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
          {characters.slice(0, 10).map((item) => (
            <div key={item.character.mal_id} className="min-w-30">
              {item.character.images?.jpg?.image_url ? (
                <img
                  src={item.character.images.jpg.image_url}
                  className="rounded-md w-full"
                  alt={item.character.name}
                />
              ) : (
                <div className="w-full h-40 bg-gray-800 rounded-md flex items-center justify-center text-gray-500 text-xs">
                  No Photo
                </div>
              )}
              <p className="text-sm mt-2 font-medium">
                {item.character.name}
              </p>
              <p className="text-xs text-gray-400">{item.role}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length ? (
        <div className="max-w-6xl mx-auto px-6 py-8">
          <h2 className="text-xl font-bold mb-4">
            You may also like
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {recommendations.map((item) => (
              <Card
                key={item.entry.mal_id}
                id={item.entry.mal_id}
                title={item.entry.title}
                poster={
                  item.entry.images?.jpg?.image_url ?? null
                }
                type="anime"
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
