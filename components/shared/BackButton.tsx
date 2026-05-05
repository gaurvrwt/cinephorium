"use client";

import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";

export default function BackButton() {
  const router = useRouter();

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    router.push("/");
  };

  return (
    <Button
      type="button"
      aria-label="Go back"
      onClick={handleBack}
      className="absolute left-4 top-4 z-20 flex h-11 w-11 items-center justify-center !rounded-full !border !border-white/25 !bg-black/25 !p-0 text-white shadow-xl shadow-black/35 backdrop-blur-md transition hover:!-translate-x-0.5 hover:!bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/60 sm:left-6 sm:top-6 sm:h-12 sm:w-12"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5 sm:h-5.5 sm:w-5.5"
        fill="none"
      >
        <path
          d="M15 6 9 12l6 6"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Button>
  );
}
