import { useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Settings,
  History,
  HelpCircle,
  LogOut,
  GraduationCap,
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: FileText, label: "Exam Results", href: "/results" },
  { icon: Settings, label: "Profile Settings", href: "/settings" },
  { icon: History, label: "Exam History", href: "/history" },
];

export function DashboardSidebar() {
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={cn(
        "flex h-screen flex-col bg-card border-r border-border transition-all duration-300 ease-in-out",
        expanded ? "w-[280px]" : "w-[72px]"
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6">
       
        {expanded && (
          <span className="text-lg font-bold text-foreground">
            ExamPro
          </span>
        )}
      </div>

      {/* User Profile */}
      <div
        className={cn(
          "mx-4 mb-6 flex items-center gap-3 rounded-lg bg-secondary/50 p-3 transition-all",
          !expanded && "justify-center px-0"
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
          <span className="text-sm font-medium text-primary">AJ</span>
        </div>

        {expanded && (
          <div className="flex flex-col">
            <span className="text-lg font-medium text-foreground">
              Alex Johnson
            </span>
            <span className="text-sm text-muted-foreground">
              CS • Senior Year
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-lg font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    !expanded && "justify-center px-2"
                  )}
                  title={!expanded ? item.label : undefined}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {expanded && item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-3">
        <button
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors",
            !expanded && "justify-center px-2"
          )}
          title={!expanded ? "Logout" : undefined}
        >
          <LogOut className="h-4 w-4" />
          {expanded && "Logout"}
        </button>
      </div>
    </aside>
  );
}
