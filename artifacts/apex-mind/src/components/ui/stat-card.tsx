import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  loading, 
  trend,
  className
}: { 
  title: string; 
  value: string | number; 
  icon?: any; 
  loading?: boolean;
  trend?: string;
  className?: string;
}) {
  return (
    <Card className={`border-border bg-card shadow-sm ${className || ''}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-xs font-medium text-muted-foreground tracking-wider uppercase">
          {title}
        </CardTitle>
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20 bg-muted" />
        ) : (
          <div className="flex items-baseline space-x-2">
            <div className="text-2xl font-bold text-foreground font-mono">{value}</div>
            {trend && <div className="text-xs text-muted-foreground">{trend}</div>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
