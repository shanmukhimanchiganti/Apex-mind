import React, { useState } from 'react';
import { Layout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/ui/status-pill';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { useToast } from '@/hooks/use-toast';
import { ShieldCheck, Download, Play, Filter, AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import { 
  useListComplianceChecks, 
  useGetComplianceSummary, 
  useExportComplianceEvidence, 
  useRunComplianceChecks 
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

export default function Compliance() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'All' | 'Pass' | 'Gap'>('All');
  const [exportingId, setExportingId] = useState<string | null>(null);

  const { data: checks, isLoading: loadingChecks } = useListComplianceChecks({ query: { queryKey: ['compliance-checks'] } });
  const { data: summary, isLoading: loadingSummary } = useGetComplianceSummary({ query: { queryKey: ['compliance-summary'] } });

  const exportMutation = useExportComplianceEvidence({
    mutation: {
      onSuccess: () => {
        toast({ title: "Export Ready", description: "Evidence package generated successfully." });
        setExportingId(null);
      },
      onError: () => {
        toast({ title: "Export Failed", description: "Could not generate evidence package.", variant: "destructive" });
        setExportingId(null);
      }
    }
  });

  const runChecksMutation = useRunComplianceChecks({
    mutation: {
      onSuccess: (data) => {
        toast({ title: "Audit Complete", description: `Run finished. ${data.newGaps} new gaps found.` });
        queryClient.invalidateQueries({ queryKey: ['compliance-checks'] });
        queryClient.invalidateQueries({ queryKey: ['compliance-summary'] });
      }
    }
  });

  const handleExport = (id: string) => {
    setExportingId(id);
    exportMutation.mutate({ id });
  };

  const filteredChecks = checks?.filter(c => filter === 'All' || c.status === filter) || [];

  const pieData = summary ? [
    { name: 'Passed', value: summary.passCount, color: 'hsl(160, 84%, 40%)' },
    { name: 'Gaps', value: summary.gapCount, color: 'hsl(348, 83%, 60%)' }
  ] : [];

  return (
    <Layout>
      <div className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Header Area */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-4 rounded-md border border-border">
          <div>
            <h2 className="text-xl font-bold font-mono tracking-wider text-foreground flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              HSE AUDIT & COMPLIANCE
            </h2>
            <p className="text-xs text-muted-foreground font-mono mt-1">
              Last Run: {summary?.lastRunAt ? new Date(summary.lastRunAt).toLocaleString() : 'Never'}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex bg-background border border-border rounded overflow-hidden">
              {['All', 'Pass', 'Gap'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-3 py-1.5 text-xs font-mono tracking-widest uppercase transition-colors ${
                    filter === f ? 'bg-primary text-primary-foreground font-bold' : 'text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <Button 
              onClick={() => runChecksMutation.mutate()} 
              disabled={runChecksMutation.isPending}
              className="font-mono text-xs uppercase tracking-widest"
            >
              {runChecksMutation.isPending ? 'Running...' : <><Play className="w-3 h-3 mr-2" /> Run Checks</>}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Main Table */}
          <Card className="lg:col-span-3 bg-card border-border shadow-sm flex flex-col">
            <CardHeader className="py-3 border-b border-border bg-muted/10">
              <CardTitle className="text-xs uppercase tracking-widest font-semibold text-muted-foreground">Compliance Ledger</CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="text-[10px] text-muted-foreground uppercase tracking-widest bg-muted/30 border-b border-border sticky top-0 backdrop-blur-md">
                  <tr>
                    <th className="px-4 py-3 font-medium">Code</th>
                    <th className="px-4 py-3 font-medium">Asset</th>
                    <th className="px-4 py-3 font-medium">Parameter</th>
                    <th className="px-4 py-3 font-medium">Threshold</th>
                    <th className="px-4 py-3 font-medium">Current</th>
                    <th className="px-4 py-3 font-medium text-center">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {loadingChecks ? (
                    Array.from({ length: 8 }).map((_, i) => (
                      <tr key={i} className="hover:bg-muted/10">
                        <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-12" /></td>
                        <td className="px-4 py-3"><Skeleton className="h-4 w-12" /></td>
                        <td className="px-4 py-3 text-center"><Skeleton className="h-6 w-16 mx-auto" /></td>
                        <td className="px-4 py-3 text-right"><Skeleton className="h-6 w-24 ml-auto" /></td>
                      </tr>
                    ))
                  ) : filteredChecks.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground font-mono text-sm">
                        No compliance records found for filter "{filter}".
                      </td>
                    </tr>
                  ) : (
                    filteredChecks.map(check => (
                      <tr key={check.id} className="hover:bg-muted/30 transition-colors group">
                        <td className="px-4 py-3 font-mono font-bold text-foreground">
                          {check.regulationCode}
                          <span className="block text-[10px] text-muted-foreground font-normal mt-0.5">{check.regulationClause}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono text-primary">{check.assetTag}</span>
                          <span className="block text-[10px] text-muted-foreground truncate max-w-[120px]">{check.assetName}</span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{check.thresholdParam}</td>
                        <td className="px-4 py-3 font-mono text-xs">{check.thresholdValue}</td>
                        <td className={`px-4 py-3 font-mono font-bold text-xs ${check.status === 'Gap' ? 'text-destructive' : 'text-[#10b981]'}`}>
                          {check.currentValue}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <StatusPill status={check.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-7 text-[10px] uppercase tracking-wider font-mono bg-background hover:bg-muted"
                            onClick={() => handleExport(check.id)}
                            disabled={exportingId === check.id}
                          >
                            {exportingId === check.id ? 'Packaging...' : <><Download className="w-3 h-3 mr-1.5" /> Evidence</>}
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Side Panel */}
          <div className="space-y-6">
            
            {/* Chart Card */}
            <Card className="bg-card border-border shadow-sm">
              <CardHeader className="py-3 border-b border-border bg-muted/10">
                <CardTitle className="text-xs uppercase tracking-widest font-semibold text-muted-foreground">Gap Distribution</CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex flex-col items-center justify-center">
                {loadingSummary ? (
                  <Skeleton className="h-48 w-48 rounded-full" />
                ) : (
                  <div className="h-48 w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={2}
                          dataKey="value"
                          stroke="none"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', fontSize: '12px', fontFamily: 'monospace' }}
                          itemStyle={{ color: 'hsl(var(--foreground))' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-bold font-mono text-foreground">{summary?.totalChecks || 0}</span>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Total</span>
                    </div>
                  </div>
                )}
                
                {summary && (
                  <div className="w-full space-y-2 mt-4">
                    <div className="flex justify-between text-xs font-mono items-center p-2 rounded bg-[#10b981]/10 border border-[#10b981]/20">
                      <div className="flex items-center text-[#10b981]"><CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Passed</div>
                      <span className="font-bold text-[#10b981]">{summary.passCount}</span>
                    </div>
                    <div className="flex justify-between text-xs font-mono items-center p-2 rounded bg-destructive/10 border border-destructive/20">
                      <div className="flex items-center text-destructive"><AlertTriangle className="w-3.5 h-3.5 mr-2" /> Gaps</div>
                      <span className="font-bold text-destructive">{summary.gapCount}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Gap Justifications List (Simulated feature to fill panel based on gaps) */}
            <Card className="bg-card border-border shadow-sm flex-1">
              <CardHeader className="py-3 border-b border-border bg-muted/10">
                <CardTitle className="text-xs uppercase tracking-widest font-semibold text-muted-foreground text-destructive flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Critical Gaps
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {checks?.filter(c => c.status === 'Gap').slice(0, 4).map(gap => (
                    <div key={gap.id} className="p-4 hover:bg-muted/20 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-mono text-xs text-primary font-bold">{gap.assetTag}</span>
                        <span className="font-mono text-[10px] text-muted-foreground bg-background px-1.5 py-0.5 rounded border border-border">{gap.regulationCode}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {gap.gapJustification || `Value ${gap.currentValue} exceeds threshold of ${gap.thresholdValue} for ${gap.thresholdParam}.`}
                      </p>
                      <button className="text-[10px] text-primary uppercase tracking-widest font-bold mt-2 flex items-center hover:underline">
                        Review Case <ChevronRight className="w-3 h-3 ml-0.5" />
                      </button>
                    </div>
                  ))}
                  {checks?.filter(c => c.status === 'Gap').length === 0 && (
                    <div className="p-8 text-center text-muted-foreground text-sm font-mono">
                      No active gaps.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </Layout>
  );
}
