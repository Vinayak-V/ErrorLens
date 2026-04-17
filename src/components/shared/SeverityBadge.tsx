import { Badge } from '@/components/ui/badge';
import { AlertTriangle, AlertCircle, Info, Flame } from 'lucide-react';
import type { Severity } from '@/types';

interface SeverityBadgeProps {
  severity: Severity;
  size?: 'sm' | 'default';
}

const severityConfig: Record<Severity, { color: string; icon: React.ElementType; label: string }> = {
  critical: {
    color: 'bg-red-500/15 text-red-400 border-red-500/30',
    icon: Flame,
    label: 'Critical',
  },
  high: {
    color: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    icon: AlertCircle,
    label: 'High',
  },
  medium: {
    color: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    icon: AlertTriangle,
    label: 'Medium',
  },
  low: {
    color: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    icon: Info,
    label: 'Low',
  },
};

export function SeverityBadge({ severity, size = 'default' }: SeverityBadgeProps) {
  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`${config.color} ${size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'} font-medium gap-1.5`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {config.label}
    </Badge>
  );
}
