import React, { useState, useMemo, useEffect } from 'react';
import { Layout } from '@/components/layout';
import { useGetGraph, useVerifyNodeRelation, useGetGraphStats, useCreateTribalKnowledge, useListTribalKnowledge, useGetNodeNeighbors } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ReactFlow, Background, Controls, MarkerType, Node, Edge, useNodesState, useEdgesState, Handle, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Activity, ShieldCheck, Database, GitMerge, Verified, Loader2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

// Custom Node component
const CustomNode = ({ data }: any) => {
  const isSelected = data.selected;
  let bg = 'bg-slate-800';
  let border = 'border-slate-600';
  let text = 'text-slate-300';
  let shape = 'rounded-full'; // equipment default
  let shadow = '';

  switch (data.group) {
    case 'equipment':
      bg = 'bg-[hsl(221,83%,53%,0.15)]';
      border = 'border-primary';
      text = 'text-primary';
      shape = 'rounded-full aspect-square flex items-center justify-center text-center p-3';
      break;
    case 'document':
      bg = 'bg-[hsl(38,92%,44%,0.15)]';
      border = 'border-warning';
      text = 'text-warning';
      shape = 'rounded-md p-2';
      break;
    case 'regulation':
      bg = 'bg-[hsl(348,83%,60%,0.15)]';
      border = 'border-destructive';
      text = 'text-destructive';
      shape = 'rounded-lg p-2';
      break;
    case 'history':
      bg = 'bg-[hsl(160,84%,40%,0.15)]';
      border = 'border-[#10b981]';
      text = 'text-[#10b981]';
      shape = 'rounded-sm p-2 rotate-45';
      break;
  }

  if (isSelected) {
    shadow = 'shadow-[0_0_15px_rgba(255,255,255,0.2)] scale-110';
  }

  return (
    <div className={`transition-all duration-300 ${shadow}`}>
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <div className={`${bg} border-2 ${border} ${shape} min-w-[60px] min-h-[60px] flex flex-col items-center justify-center relative overflow-hidden backdrop-blur-md`}>
        {data.group === 'history' ? (
          <div className="-rotate-45">
            <span className={`text-[10px] font-mono font-bold ${text} break-words line-clamp-2 leading-tight text-center max-w-[50px]`}>{data.label}</span>
          </div>
        ) : (
          <span className={`text-xs font-mono font-bold ${text} break-words line-clamp-2 leading-tight text-center`}>{data.label}</span>
        )}
        {data.verified && (
          <div className="absolute top-0 right-0 w-2 h-2 bg-[#10b981] rounded-full border border-background"></div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
    </div>
  );
};

const nodeTypes = { custom: CustomNode };

export default function GraphBrain() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeFilters, setActiveFilters] = useState<string[]>(['equipment', 'document', 'regulation', 'history']);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  const { data: graphData, isLoading: loadingGraph } = useGetGraph({ query: { queryKey: ['graph'] } });
  const { data: stats, isLoading: loadingStats } = useGetGraphStats({ query: { queryKey: ['graph-stats'] } });
  const { data: neighbors } = useGetNodeNeighbors(selectedNodeId || '', { query: { enabled: !!selectedNodeId, queryKey: ['graph-neighbors', selectedNodeId] } });
  const { data: tribalNotes } = useListTribalKnowledge({ query: { queryKey: ['tribal-knowledge'] } });

  const verifyMutation = useVerifyNodeRelation({
    mutation: {
      onSuccess: () => {
        toast({ title: "Relation Verified", description: "Node relation marked as verified." });
        queryClient.invalidateQueries({ queryKey: ['graph'] });
      }
    }
  });

  const createNoteMutation = useCreateTribalKnowledge({
    mutation: {
      onSuccess: () => {
        toast({ title: "Saved to Graph", description: "Tribal knowledge added." });
        setNoteText('');
        queryClient.invalidateQueries({ queryKey: ['tribal-knowledge'] });
      }
    }
  });

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (graphData) {
      const filteredNodes = graphData.nodes.filter(n => activeFilters.includes(n.group));
      const nodeIds = new Set(filteredNodes.map(n => n.id));
      const filteredEdges = graphData.edges.filter(e => nodeIds.has(e.source) && nodeIds.has(e.target));

      const flowNodes: Node[] = filteredNodes.map(node => ({
        id: node.id,
        type: 'custom',
        position: { x: node.positionLeft || Math.random() * 500, y: node.positionTop || Math.random() * 500 },
        data: { 
          label: node.label, 
          group: node.group, 
          verified: node.verified,
          selected: node.id === selectedNodeId || neighbors?.nodes.some(n => n.id === node.id)
        },
      }));

      const flowEdges: Edge[] = filteredEdges.map(edge => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.relationType,
        animated: edge.source === selectedNodeId || edge.target === selectedNodeId,
        style: { stroke: edge.verified ? '#10b981' : 'hsl(var(--muted-foreground))', strokeWidth: edge.verified ? 2 : 1 },
        labelStyle: { fill: 'hsl(var(--muted-foreground))', fontSize: 10, fontFamily: 'monospace' },
        labelBgStyle: { fill: 'hsl(var(--background))', fillOpacity: 0.8 },
        markerEnd: { type: MarkerType.ArrowClosed, color: edge.verified ? '#10b981' : 'hsl(var(--muted-foreground))' },
      }));

      setNodes(flowNodes);
      setEdges(flowEdges);
    }
  }, [graphData, activeFilters, selectedNodeId, neighbors, setNodes, setEdges]);

  const toggleFilter = (group: string) => {
    setActiveFilters(prev => 
      prev.includes(group) ? prev.filter(g => g !== group) : [...prev, group]
    );
  };

  const handleNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  };

  const selectedNodeData = graphData?.nodes.find(n => n.id === selectedNodeId);
  const relevantNotes = tribalNotes?.filter(note => note.graphNodeId === selectedNodeId || note.assetTag === selectedNodeData?.label);

  const handleSaveNote = () => {
    if (!selectedNodeData || !noteText.trim()) return;
    createNoteMutation.mutate({
      data: {
        assetId: selectedNodeData.id, // Or map properly
        author: 'Current User',
        noteText: noteText
      }
    });
  };

  return (
    <Layout>
      <div className="flex h-[calc(100vh-6rem)] gap-4">
        
        {/* Main Canvas */}
        <div className="flex-1 flex flex-col gap-4 relative">
          
          {/* Top Bar / Stats */}
          <div className="flex items-center justify-between bg-card p-3 rounded-md border border-border shadow-sm">
            <div className="flex gap-2">
              {[
                { id: 'equipment', label: 'Equipment', color: 'bg-primary/20 text-primary border-primary' },
                { id: 'document', label: 'Documents', color: 'bg-warning/20 text-warning border-warning' },
                { id: 'regulation', label: 'Regulations', color: 'bg-destructive/20 text-destructive border-destructive' },
                { id: 'history', label: 'History', color: 'bg-[#10b981]/20 text-[#10b981] border-[#10b981]' }
              ].map(f => (
                <Badge 
                  key={f.id} 
                  variant="outline" 
                  className={`cursor-pointer font-mono tracking-wider transition-colors ${activeFilters.includes(f.id) ? f.color : 'text-muted-foreground border-border hover:bg-muted'}`}
                  onClick={() => toggleFilter(f.id)}
                >
                  {f.label}
                </Badge>
              ))}
            </div>

            <div className="flex items-center gap-6 text-sm font-mono text-muted-foreground">
              {loadingStats ? <Skeleton className="h-4 w-32" /> : (
                <>
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4" />
                    <span>{stats?.totalNodes} Nodes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GitMerge className="w-4 h-4" />
                    <span>{stats?.totalEdges} Edges</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Canvas */}
          <div className="flex-1 bg-[#0f172a] rounded-md border border-border overflow-hidden relative shadow-inner">
             {loadingGraph ? (
               <div className="absolute inset-0 flex items-center justify-center">
                 <Loader2 className="w-8 h-8 animate-spin text-primary" />
               </div>
             ) : (
               <ReactFlow
                 nodes={nodes}
                 edges={edges}
                 nodeTypes={nodeTypes}
                 onNodesChange={onNodesChange}
                 onEdgesChange={onEdgesChange}
                 onNodeClick={handleNodeClick}
                 onPaneClick={() => setSelectedNodeId(null)}
                 fitView
                 proOptions={{ hideAttribution: true }}
                 minZoom={0.1}
               >
                 <Background color="hsl(var(--border))" gap={20} size={1} />
                 <Controls className="bg-card border-border fill-foreground" />
               </ReactFlow>
             )}
          </div>
        </div>

        {/* Right Info Panel */}
        <Card className="w-96 flex flex-col border-border bg-card shadow-sm h-full shrink-0">
          <CardHeader className="border-b border-border pb-4 bg-muted/10">
            <CardTitle className="text-sm font-semibold tracking-widest uppercase text-muted-foreground flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Node Details
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
            {selectedNodeData ? (
              <>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-bold font-mono text-foreground mb-1">{selectedNodeData.label}</h3>
                    <div className="flex gap-2">
                      <Badge variant="outline" className="font-mono bg-muted text-muted-foreground uppercase text-[10px]">
                        {selectedNodeData.group}
                      </Badge>
                      {selectedNodeData.verified && (
                        <Badge variant="outline" className="font-mono bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30 uppercase text-[10px]">
                          <Verified className="w-3 h-3 mr-1" /> Verified
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <h4 className="text-xs uppercase tracking-widest font-semibold text-muted-foreground mb-3">Relations</h4>
                    <div className="space-y-2">
                      {neighbors?.edges.map(edge => {
                        const targetNode = neighbors.nodes.find(n => n.id === edge.target || n.id === edge.source && n.id !== selectedNodeId);
                        return (
                          <div key={edge.id} className="flex items-center justify-between p-2 rounded border border-border bg-background">
                            <div className="flex items-center gap-2 text-sm">
                              <GitMerge className="w-3 h-3 text-muted-foreground" />
                              <span className="text-muted-foreground">{edge.relationType}</span>
                              <span className="font-mono font-bold text-foreground">{targetNode?.label}</span>
                            </div>
                            {!edge.verified && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 text-[10px] px-2"
                                onClick={() => verifyMutation.mutate()}
                                disabled={verifyMutation.isPending}
                              >
                                Verify
                              </Button>
                            )}
                          </div>
                        );
                      })}
                      {!neighbors?.edges.length && (
                        <span className="text-xs text-muted-foreground font-mono">No relations found.</span>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <h4 className="text-xs uppercase tracking-widest font-semibold text-muted-foreground mb-3">Tribal Knowledge</h4>
                    <div className="space-y-3 mb-4">
                      {relevantNotes?.map(note => (
                        <div key={note.id} className="p-3 rounded bg-muted/30 border border-border text-sm">
                          <p className="text-foreground whitespace-pre-wrap">{note.noteText}</p>
                          <div className="mt-2 text-[10px] font-mono text-muted-foreground flex justify-between">
                            <span>{note.author}</span>
                            <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                      {!relevantNotes?.length && (
                        <p className="text-xs text-muted-foreground font-mono italic">No operational notes attached.</p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Textarea 
                        placeholder="Add field observation or rule of thumb..." 
                        className="min-h-[80px] text-sm font-mono resize-none bg-background focus-visible:ring-primary/50"
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                      />
                      <Button 
                        className="w-full font-semibold uppercase tracking-wider text-xs" 
                        size="sm"
                        onClick={handleSaveNote}
                        disabled={createNoteMutation.isPending || !noteText.trim()}
                      >
                        {createNoteMutation.isPending ? 'Saving...' : 'Save to Graph'}
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-muted-foreground gap-3">
                <ShieldCheck className="w-10 h-10 opacity-20" />
                <p className="text-sm font-mono uppercase tracking-widest">Select a node in the graph</p>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </Layout>
  );
}
