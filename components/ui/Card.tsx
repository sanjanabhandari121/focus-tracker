import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card p-5 sm:p-6", className)} {...props} />;
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold text-ink dark:text-ink-dark">{title}</h3>
        {subtitle && (
          <p className="mt-0.5 text-xs text-muted dark:text-muted-dark">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
