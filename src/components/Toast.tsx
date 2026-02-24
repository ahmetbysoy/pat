import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Bell, CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react";

export interface ToastMessage {
  id: string;
  type: 'signal' | 'result' | 'liquidation' | 'pyramid' | 'alert' | 'info';
  title: string;
  message: string;
  color?: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (toast) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 300); // Wait for animation
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toast, onClose]);

  if (!toast) return null;

  const getIcon = () => {
    switch (toast.type) {
      case 'signal': return <TargetIcon className="text-gr" />;
      case 'result': return toast.message.includes('WIN') ? <CheckCircle className="text-gr" /> : <XCircle className="text-re" />;
      case 'liquidation': return <ZapIcon className="text-re" />;
      case 'pyramid': return <LayersIcon className="text-re" />;
      default: return <Bell className="text-ye" />;
    }
  };

  const borderColor = toast.color || (toast.type === 'signal' ? '#00d4aa' : '#ff4757');

  return (
    <div 
      className={cn(
        "fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-[400px]",
        "bg-bg2/95 backdrop-blur-xl border rounded-2xl p-3 shadow-2xl transition-all duration-300",
        visible ? "translate-y-0 opacity-100" : "-translate-y-12 opacity-0"
      )}
      style={{ borderColor: borderColor }}
    >
      <div className="flex items-center gap-3">
        <span className="text-xl">{getIcon()}</span>
        <div>
          <div className="font-bold text-[11px] text-zinc-100">{toast.title}</div>
          <div className="text-[9px] text-zinc-400 mt-0.5">{toast.message}</div>
        </div>
      </div>
    </div>
  );
}

// Simple icons for internal use to avoid circular deps or extra imports if not needed
const TargetIcon = ({ className }: { className?: string }) => <span className={className}>🎯</span>;
const ZapIcon = ({ className }: { className?: string }) => <span className={className}>⚡</span>;
const LayersIcon = ({ className }: { className?: string }) => <span className={className}>🏛️</span>;
