import Card from "@/components/shared/Card";

export default function Row({ title, data, type, loading }: any) {
  return (
    <div className="mt-10">
      <h2 className="text-xl font-bold mb-4 text-white">{title}</h2>

      <div className="flex gap-4 overflow-x-auto">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} loading />
            ))
          : data?.map((item: any) => {
              const isAnime = type === "anime";

              const id = isAnime ? item.mal_id : item.id;

              const titleText = isAnime
                ? item.title
                : item.title || item.name;

              const poster = isAnime
                ? item.images?.jpg?.image_url
                : item.poster_path &&
                  `https://image.tmdb.org/t/p/w300${item.poster_path}`;

              const rating = isAnime
                ? item.score
                : item.vote_average;

              const year = isAnime
                ? item.year
                : item.release_date?.split("-")[0];

              return (
                <Card
                  key={id}
                  id={id}
                  title={titleText}
                  poster={poster}
                  type={type}
                  rating={rating}
                  year={year}
                />
              );
            })}
      </div>
    </div>
  );
}