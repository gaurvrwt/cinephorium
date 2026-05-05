"use client";

import Link from "next/link";
import clsx from "clsx";
import Skeleton from "@/components/shared/Skeleton";

type CardProps = {
  id?: number;
  title?: string;
  poster?: string | null;
  type?: "movie" | "tv" | "anime";
  rating?: number;
  year?: string;
  variant?: "default" | "compact";
  loading?: boolean;
};

export default function Card({
  id,
  title,
  poster,
  type,
  rating,
  year,
  variant = "default",
  loading = false,
}: CardProps) {
  const height =
    variant === "compact" ? "h-[180px]" : "h-[220px]";
  const width =
    variant === "compact" ? "min-w-[120px]" : "min-w-[150px]";
  const hasRating = typeof rating === "number" && rating > 0;
  const hasMeta = Boolean(year || hasRating);

  // 🟡 LOADING STATE
  if (loading) {
    return (
      <div className={clsx("cursor-pointer", width)}>
        <Skeleton className={clsx("w-full", height)} />
        <Skeleton className="mt-2 h-4 w-3/4" />
      </div>
    );
  }

  return (
    <Link href={`/${type}/${id}`}>
      <div className={clsx("cursor-pointer group", width)}>
        
        {/* 🎬 Poster */}
        <div className="relative overflow-hidden rounded-md">
          {poster ? (
            <img
              src={poster}
              alt={title}
              className={clsx(
                "w-full object-cover rounded-md transform transition duration-300 group-hover:scale-105",
                height
              )}
            />
          ) : (
            <div
              className={clsx(
                "bg-gray-800 flex items-center justify-center text-gray-400 text-xs rounded-md",
                height
              )}
            >
              No Image
            </div>
          )}

          {/* ⭐ Rating */}
          {hasRating && (
            <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
              ⭐ {rating.toFixed(1)}
            </div>
          )}
        </div>

        {/* 📝 Info */}
        <div className="mt-2">
          <p className="text-sm text-white line-clamp-2">
            {title}
          </p>

          {hasMeta && (
            <p className="text-xs text-gray-400 mt-1">
              {year} {year && hasRating ? "•" : ""}{" "}
              {hasRating ? `⭐ ${rating.toFixed(1)}` : ""}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
