import React from 'react';
import { cn } from '@/lib/utils';

interface StatusPillProps {
  status: 'Normal' | 'Warning' | 'Critical' | 'Pass' | 'Gap' | string;
  className?: string;
}

export function StatusPill({ status, className }: StatusPillProps) {
  let bgColor = 'bg-gray-800';
  let textColor = 'text-gray-400';
  let borderColor = 'border-gray-700';

  if (status === 'Normal' || status === 'Pass') {
    bgColor = 'bg-[hsl(160,84%,40%,0.15)]';
    textColor = 'text-[#10b981]';
    borderColor = 'border-[#10b981]/30';
  } else if (status === 'Warning') {
    bgColor = 'bg-[hsl(38,92%,44%,0.15)]';
    textColor = 'text-[#d97706]';
    borderColor = 'border-[#d97706]/30';
  } else if (status === 'Critical' || status === 'Gap') {
    bgColor = 'bg-[hsl(348,83%,60%,0.15)]';
    textColor = 'text-[#ef4444]';
    borderColor = 'border-[#ef4444]/30';
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border font-mono tracking-tight',
        bgColor,
        textColor,
        borderColor,
        className
      )}
      data-testid={`status-pill-${status}`}
    >
      {status.toUpperCase()}
    </span>
  );
}
