import { SelectHTMLAttributes } from "react";
import clsx from "clsx";
import Skeleton from "@/components/shared/Skeleton";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  loading?: boolean;
};

export default function Select({
  className,
  loading = false,
  ...props
}: SelectProps) {
  const shapeClassName = clsx(
    "w-full p-2 rounded-md border border-gray-700",
    className
  );
  const selectClassName = clsx(
    shapeClassName,
    "bg-[#1a1a1a] text-white"
  );

  if (loading) {
    return <Skeleton className={clsx(shapeClassName, "h-10")} />;
  }

  return (
    <select
      {...props}
      className={selectClassName}
    />
  );
}
