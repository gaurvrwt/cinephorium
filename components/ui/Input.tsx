import { InputHTMLAttributes } from "react";
import clsx from "clsx";
import Skeleton from "@/components/shared/Skeleton";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  loading?: boolean;
};

export default function Input({
  className,
  loading = false,
  ...props
}: InputProps) {
  const shapeClassName = clsx(
    "w-full p-3 rounded-md border border-gray-700",
    className
  );
  const inputClassName = clsx(
    shapeClassName,
    "bg-[#1a1a1a] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
  );

  if (loading) {
    return <Skeleton className={clsx(shapeClassName, "h-12")} />;
  }

  return (
    <input
      {...props}
      className={inputClassName}
    />
  );
}
