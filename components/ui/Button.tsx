import { ButtonHTMLAttributes } from "react";
import clsx from "clsx";
import Skeleton from "@/components/shared/Skeleton";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
};

export default function Button({
  className,
  loading = false,
  ...props
}: ButtonProps) {
  const shapeClassName = clsx(
    "px-4 py-2 rounded-md",
    className
  );
  const buttonClassName = clsx(
    shapeClassName,
    "bg-blue-600 text-white hover:bg-blue-700 transition"
  );

  if (loading) {
    return <Skeleton className={clsx(shapeClassName, "h-10")} />;
  }

  return (
    <button
      {...props}
      className={buttonClassName}
    />
  );
}
