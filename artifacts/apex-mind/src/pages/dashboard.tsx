import React from 'react';
import { Layout } from '@/components/layout';
import { StatCard } from '@/components/ui/stat-card';
import { StatusPill } from '@/components/ui/status-pill';
import { 
  useGetDashboardSummary, 
  useGetUptimeTrend, 
  useGetActivityFeed, 
  useListAssets, 
  useGetComplianceSummary 
} from '@workspace/api-client-react';
import { 
  Activity, 
  FileText, 
  Tags, 
  ShieldAlert,
  ServerCrash
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({ query: { queryKey: ['dashboard-summary'] } });
  const { data: uptimeData, isLoading: loadingUptime } = useGetUptimeTrend({ query: { queryKey: ['uptime-trend'] } });
  const { data: activities, isLoading: loadingActivity } = useGetActivityFeed({ query: { queryKey: ['activity-feed'] } });
  const { data: assets, isLoading: loadingAssets } = useListAssets({ query: { queryKey: ['assets'] } });
  const { data: compliance, isLoading: loadingCompliance } = useGetComplianceSummary({ query: { queryKey: ['compliance-summary'] } });

  return (
    <Layout>
      <div className="space-y-6 max-w-7xl mx-auto">
        
        {/* KPI Row */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            title="Plant Uptime" 
            value={summary ? `${summary.plantUptimePercent}%` : '0%'} 
            icon={Activity} 
            loading={loadingSummary} 
            trend="30 Days"
          />
          <StatCard 
            title="Ingested Docs" 
            value={summary?.documentsIngested || 0} 
            icon={FileText} 
            loading={loadingSummary} 
          />
          <StatCard 
            title="Registered Tags" 
            value={summary?.registeredTags || 0} 
            icon={Tags} 
            loading={loadingSummary} 
          />
          <StatCard 
            title="Active Gaps" 
            value={summary?.activeComplianceGaps || 0} 
            icon={ShieldAlert} 
            loading={loadingSummary}
            className={summary?.activeComplianceGaps && summary.activeComplianceGaps > 0 ? 'border-destructive/50 bg-destructive/5' : ''}
          />
        </div>

        <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
          {/* Main Chart Area */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="text-sm tracking-widest text-muted-foreground uppercase flex items-center">
                  <Activity className="w-4 h-4 mr-2" />
                  System Uptime Trend (30 Days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] w-full">
                  {loadingUptime ? (
                    <Skeleton className="w-full h-full bg-muted" />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={uptimeData || []} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorUptime" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis 
                          dataKey="date" 
                          stroke="hsl(var(--muted-foreground))" 
                          fontSize={10} 
                          tickLine={false} 
                          axisLine={false}
                          tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        />
                        <YAxis 
                          stroke="hsl(var(--muted-foreground))" 
                          fontSize={10} 
                          tickLine={false} 
                          axisLine={false} 
                          domain={[95, 100]}
                        />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', fontSize: '12px' }}
                          itemStyle={{ color: 'hsl(var(--foreground))' }}
                        />
                        <Area type="monotone" dataKey="uptime" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorUptime)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Asset Health List */}
            <Card className="bg-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm tracking-widest text-muted-foreground uppercase flex items-center">
                  <ServerCrash className="w-4 h-4 mr-2" />
                  Critical Asset Health Monitor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                      <tr>
                        <th className="px-4 py-3 font-medium">Tag ID</th>
                        <th className="px-4 py-3 font-medium">Asset Name</th>
                        <th className="px-4 py-3 font-medium">Location</th>
                        <th className="px-4 py-3 font-medium text-right">Risk Score</th>
                        <th className="px-4 py-3 font-medium text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loadingAssets ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="border-b border-border">
                            <td className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>
                            <td className="px-4 py-3"><Skeleton className="h-4 w-32" /></td>
                            <td className="px-4 py-3"><Skeleton className="h-4 w-16" /></td>
                            <td className="px-4 py-3"><Skeleton className="h-4 w-10 ml-auto" /></td>
                            <td className="px-4 py-3 text-center"><Skeleton className="h-6 w-16 mx-auto" /></td>
                          </tr>
                        ))
                      ) : (
                        assets?.slice(0, 10).map((asset) => (
                          <tr key={asset.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-3 font-mono text-primary">{asset.tag}</td>
                            <td className="px-4 py-3 text-foreground">{asset.name}</td>
                            <td className="px-4 py-3 text-muted-foreground">{asset.unitLocation}</td>
                            <td className="px-4 py-3 text-right font-mono">{asset.riskScore}</td>
                            <td className="px-4 py-3 text-center">
                              <StatusPill status={asset.status} />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel */}
          <div className="space-y-6">
            
            {/* Compliance Snapshot */}
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="text-sm tracking-widest text-muted-foreground uppercase flex items-center">
                  <ShieldAlert className="w-4 h-4 mr-2" />
                  Compliance Snapshot
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingCompliance ? (
                  <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 rounded bg-muted/30 border border-border">
                      <span className="text-sm text-muted-foreground">Total Checks</span>
                      <span className="text-lg font-mono text-foreground">{compliance?.totalChecks || 0}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded bg-[hsl(160,84%,40%,0.1)] border border-[#10b981]/20">
                      <span className="text-sm text-[#10b981]">Passed</span>
                      <span className="text-lg font-mono text-[#10b981]">{compliance?.passCount || 0}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded bg-[hsl(348,83%,60%,0.1)] border border-[#ef4444]/20">
                      <span className="text-sm text-[#ef4444]">Critical Gaps</span>
                      <span className="text-lg font-mono text-[#ef4444] font-bold">{compliance?.criticalGaps || 0}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Activity Feed */}
            <Card className="bg-card flex-1 flex flex-col h-[500px]">
              <CardHeader className="pb-3 border-b border-border">
                <CardTitle className="text-sm tracking-widest text-muted-foreground uppercase flex items-center">
                  <Activity className="w-4 h-4 mr-2" />
                  Live Activity Feed
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-0">
                <div className="divide-y divide-border">
                  {loadingActivity ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="p-4 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/4" />
                      </div>
                    ))
                  ) : (
                    activities?.map((activity) => (
                      <div key={activity.id} className="p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground uppercase tracking-wider">
                            {activity.type.replace('_', ' ')}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {new Date(activity.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm text-foreground mt-2 leading-relaxed">
                          {activity.message}
                        </p>
                        {(activity.assetTag || activity.author) && (
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            {activity.assetTag && (
                              <span className="font-mono text-primary">[{activity.assetTag}]</span>
                            )}
                            {activity.author && (
                              <span>by {activity.author}</span>
                            )}
                          </div>
                        )}
                      </div>
                    ))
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
