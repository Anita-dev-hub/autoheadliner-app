import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Wrench, Images, ClipboardList, User } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/", label: "Начало", icon: Home },
  { to: "/services", label: "Услуги", icon: Wrench },
  { to: "/portfolio", label: "Проекти", icon: Images },
  { to: "/requests", label: "Заявки", icon: ClipboardList },
  { to: "/profile", label: "Профил", icon: User },
];

export default function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[440px] -translate-x-1/2 border-t border-white/10 bg-[#1b1e23]/95 backdrop-blur-xl">
      <div className="flex items-stretch justify-around px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {TABS.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className="tap relative flex flex-1 flex-col items-center gap-1 rounded-xl py-2"
            >
              <span
                className={cn(
                  "absolute -top-[7px] h-[2px] w-8 rounded-full transition-all duration-300",
                  active ? "bg-gold opacity-100" : "opacity-0"
                )}
              />
              <Icon
                className={cn(
                  "h-[21px] w-[21px] transition-colors duration-200",
                  active ? "text-gold" : "text-white/45"
                )}
                strokeWidth={active ? 1.9 : 1.6}
              />
              <span
                className={cn(
                  "text-[10px] font-medium tracking-wide transition-colors duration-200",
                  active ? "text-beige" : "text-white/40"
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}