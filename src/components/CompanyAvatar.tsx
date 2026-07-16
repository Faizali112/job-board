import { initials } from "@/lib/utils";

export function CompanyAvatar({
  company,
  hue,
  size = "md",
}: {
  company: string;
  hue: number;
  size?: "md" | "lg";
}) {
  const dims = size === "lg" ? "h-16 w-16 rounded-2xl text-xl" : "h-12 w-12 rounded-xl text-sm";
  return (
    <div
      aria-hidden
      className={`grid shrink-0 place-items-center font-bold text-white shadow-md ${dims}`}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 72% 55%), hsl(${(hue + 40) % 360} 70% 45%))`,
        boxShadow: `0 4px 14px hsl(${hue} 72% 50% / 0.3)`,
      }}
    >
      {initials(company)}
    </div>
  );
}
