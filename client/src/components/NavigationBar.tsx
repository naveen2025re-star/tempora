import { type ViewType, type User } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Calendar, CalendarDays, CalendarClock, Sun, Moon, LogOut, User as UserIcon, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { QuickAddInput } from "./QuickAddInput";
import { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavigationBarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  onQuickAdd: (text: string) => void;
  breadcrumbs: string[];
  user?: User | null;
  onLogout?: () => void;
  onOpenFocus?: () => void;
}

export function NavigationBar({ 
  currentView, 
  onViewChange, 
  onQuickAdd,
  breadcrumbs,
  user,
  onLogout,
  onOpenFocus
}: NavigationBarProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains('dark');
    setIsDark(isDarkMode);
  }, []);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      
      const key = e.key.toLowerCase();
      if (key === "m") onViewChange("monthly");
      else if (key === "w") onViewChange("weekly");
      else if (key === "d") onViewChange("daily");
      else if (key === "t") {
        onViewChange("daily");
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [onViewChange]);

  const viewButtons: Array<{ view: ViewType; icon: typeof Calendar; label: string; shortcut: string }> = [
    { view: "monthly", icon: Calendar, label: "Monthly", shortcut: "M" },
    { view: "weekly", icon: CalendarDays, label: "Weekly", shortcut: "W" },
    { view: "daily", icon: CalendarClock, label: "Daily", shortcut: "D" },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="h-16 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-semibold">Tempora</h1>
          
          <div className="hidden sm:flex items-center gap-1 text-sm text-muted-foreground">
            {breadcrumbs.map((crumb, i) => (
              <div key={i} className="flex items-center gap-1">
                {i > 0 && <span className="mx-1">/</span>}
                <span className={cn(i === breadcrumbs.length - 1 && "text-foreground font-medium")}>
                  {crumb}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:block flex-1 max-w-md">
            <QuickAddInput 
              onAdd={onQuickAdd} 
              viewContext={currentView}
            />
          </div>

          <div className="flex items-center gap-1 border rounded-lg p-1">
            {viewButtons.map(({ view, icon: Icon, label, shortcut }) => (
              <Button
                key={view}
                size="sm"
                variant={currentView === view ? "secondary" : "ghost"}
                onClick={() => onViewChange(view)}
                className={cn(
                  "gap-1.5 relative",
                  currentView === view && "bg-secondary"
                )}
                data-testid={`button-view-${view}`}
                title={`${label} (${shortcut})`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
                <kbd className="hidden lg:inline-flex items-center rounded border bg-muted px-1 font-mono text-xs text-muted-foreground ml-1">
                  {shortcut}
                </kbd>
              </Button>
            ))}
          </div>

          {onOpenFocus && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onOpenFocus}
              className="gap-1.5"
              data-testid="button-open-focus"
              title="Focus Mode (F)"
            >
              <Timer className="w-4 h-4" />
              <span className="hidden lg:inline">Focus</span>
            </Button>
          )}

          <Button
            size="icon"
            variant="ghost"
            onClick={toggleTheme}
            data-testid="button-theme-toggle"
            title="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {user && onLogout && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2"
                  data-testid="button-user-menu"
                >
                  <UserIcon className="w-4 h-4" />
                  <span className="hidden sm:inline max-w-[120px] truncate">
                    {user.name || user.email}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  <div className="font-medium text-foreground">{user.name || "User"}</div>
                  <div className="text-xs truncate">{user.email}</div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={onLogout}
                  data-testid="button-logout"
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
      
      <div className="md:hidden px-4 pb-3">
        <QuickAddInput 
          onAdd={onQuickAdd} 
          viewContext={currentView}
        />
      </div>
    </nav>
  );
}
