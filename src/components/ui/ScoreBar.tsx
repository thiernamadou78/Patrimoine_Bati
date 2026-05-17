import { scoreBgColor, scoreLabel } from '../../lib/score';

interface ScoreBarProps {
  score: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ScoreBar({ score, showLabel = true, size = 'md' }: ScoreBarProps) {
  const heights: Record<string, string> = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' };

  return (
    <div className="w-full">
      <div className={`w-full bg-slate-200 rounded-full ${heights[size]}`}>
        <div
          className={`${heights[size]} rounded-full transition-all duration-500 ${scoreBgColor(score)}`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-slate-500">{scoreLabel(score)}</span>
          <span className="text-xs font-semibold text-slate-700">{score}/100</span>
        </div>
      )}
    </div>
  );
}
