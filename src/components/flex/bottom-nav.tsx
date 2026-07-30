import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "motion/react";
import { CalendarCheck, Home, User } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md px-5 pb-5"
    >
      <div className="glass-strong flex items-center justify-between rounded-full p-2">
        {TABS.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              className="tap relative flex flex-1 flex-col items-center justify-center gap-1 rounded-full py-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="grad-red absolute inset-0 rounded-full opacity-90"
                />
              )}
              <Icon
                className={cn(
                  "relative size-5",
                  active ? "text-primary-foreground" : "text-muted-foreground",
                )}
              />
              <span
                className={cn(
                  "relative text-[10px] font-bold tracking-wide uppercase",
                  active ? "text-primary-foreground" : "text-muted-foreground",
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
