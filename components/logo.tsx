import Image from "next/image";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt="FutureCast"
      width={56}
      height={56}
      priority
      className={cn(
        "h-7 w-7 rounded-[8px] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
        className
      )}
    />
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-[17px] font-semibold tracking-[-0.02em] text-ink">
        Future<span className="text-mint">Cast</span>
      </span>
    </span>
  );
}
