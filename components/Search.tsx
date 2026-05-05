"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/shared/Skeleton";

export default function Search() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  // ⏱️ Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  // 🚀 Fetch
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([]);
      return;
    }

    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await fetch(`/api/search?q=${debouncedQuery}`, {
          signal: controller.signal,
        });

        const data = await res.json();

        setResults(data.results);
        setOpen(true);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => controller.abort();
  }, [debouncedQuery]);

  // 🔍 Enter → search page
  const handleKeyDown = (e: any) => {
    if (e.key === "Enter" && query.trim()) {
      router.push(`/search?q=${query}`);
      setOpen(false);
    }
  };

  // ❌ Close dropdown
  useEffect(() => {
    const handleClick = (e: any) => {
      if (!e.target.closest(".search-container")) {
        setOpen(false);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  // 🧠 Group
  const anime = results.filter(r => r.type === "anime");
  const movies = results.filter(r => r.type === "movie");
  const tv = results.filter(r => r.type === "tv");

  return (
    <div className="search-container relative w-full max-w-xl mx-auto mt-10">
      
      {/* 🔍 Input (UI Component) */}
      <Input
        placeholder="Search movies, anime, TV..."
        value={query}
        onChange={(e: any) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => results.length && setOpen(true)}
      />

      {/* ⏳ Loading */}
      {loading && (
        <div className="absolute top-full mt-2 w-full bg-[#1a1a1a] border border-gray-700 p-3 rounded shadow z-50">
          {Array.from({ length: 4 }).map((_, i) => (
            <SearchItemSkeleton key={i} />
          ))}
        </div>
      )}

      {/* 📦 Dropdown */}
      {open && results.length > 0 && (
        <div className="absolute top-full left-0 w-full bg-[#1a1a1a] border border-gray-700 rounded-md shadow-lg mt-2 max-h-100 overflow-y-auto z-50">

          {anime.length > 0 && (
            <Section title="🍥 Anime">
              {anime.slice(0, 5).map(item => (
                <Item key={item.id} item={item} />
              ))}
            </Section>
          )}

          {movies.length > 0 && (
            <Section title="🎬 Movies">
              {movies.slice(0, 5).map(item => (
                <Item key={item.id} item={item} />
              ))}
            </Section>
          )}

          {tv.length > 0 && (
            <Section title="📺 TV Shows">
              {tv.slice(0, 5).map(item => (
                <Item key={item.id} item={item} />
              ))}
            </Section>
          )}

          {/* 🔗 View All (UI Button) */}
          <div className="p-2">
            <Button
              className="w-full text-sm"
              onClick={() => {
                router.push(`/search?q=${query}`);
                setOpen(false);
              }}
            >
              View all results →
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: any) {
  return (
    <div className="p-2">
      <h3 className="text-sm font-semibold text-gray-400 mb-2">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Item({ item }: any) {
  return (
    <Link href={`/${item.type}/${item.id}`}>
      <div className="flex items-center gap-3 p-2 hover:bg-[#2a2a2a] transition cursor-pointer rounded">
        {item.poster && (
          <img
            src={item.poster}
            alt={item.title}
            className="w-10 h-14 object-cover rounded"
          />
        )}
        <div>
          <p className="text-sm font-medium text-white">
            {item.title}
          </p>
          <span className="text-xs text-gray-400 capitalize">
            {item.type}
          </span>
        </div>
      </div>
    </Link>
  );
}

function SearchItemSkeleton() {
  return (
    <div className="flex items-center gap-3 p-2 rounded">
      <Skeleton className="w-10 h-14 rounded" />
      <div className="flex-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/4 mt-2" />
      </div>
    </div>
  );
}
