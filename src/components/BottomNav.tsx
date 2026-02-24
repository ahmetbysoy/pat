import { cn } from "@/lib/utils";
import { BarChart2, Zap, Target, Layers, Settings, Activity } from "lucide-react";

interface BottomNavProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

export function BottomNav({ currentView, onNavigate }: BottomNavProps) {
  const navItems = [
    { id: 'dashboard', label: 'Panel', icon: BarChart2 },
    { id: 'signals', label: 'Sinyal', icon: Target },
    { id: 'liq', label: 'Liq', icon: Zap },
    { id: 'pyramid', label: 'Piramit', icon: Layers },
    { id: 'charts', label: 'Grafik', icon: Activity },
    { id: 'settings', label: 'Ayar', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-bg1/95 backdrop-blur-xl border-t border-white/5 z-50 pb-[env(safe-area-inset-bottom)] rounded-t-2xl">
      <div className="flex justify-between items-center px-1">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-2 relative transition-all duration-200",
                isActive ? "text-gr" : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              <item.icon size={18} className={cn("mb-1 transition-transform", isActive && "-translate-y-0.5")} />
              <span className="text-[9px] font-semibold tracking-wide">{item.label}</span>
              {isActive && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-gr" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

