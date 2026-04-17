import { Badge } from '@/components/ui/badge';

interface ConfidenceBadgeProps {
  confidence: number;
  size?: 'sm' | 'default';
}

export function ConfidenceBadge({ confidence, size = 'default' }: ConfidenceBadgeProps) {
  const getColor = (c: number) => {
    if (c >= 80) return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
    if (c >= 60) return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
    if (c >= 40) return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    return 'bg-red-500/15 text-red-400 border-red-500/30';
  };

  const getLabel = (c: number) => {
    if (c >= 80) return 'High Confidence';
    if (c >= 60) return 'Medium Confidence';
    if (c >= 40) return 'Low Confidence';
    return 'Very Low';
  };

  return (
    <Badge
      variant="outline"
      className={`${getColor(confidence)} ${size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'} font-medium`}
    >
      {confidence}% — {getLabel(confidence)}
    </Badge>
  );
}
