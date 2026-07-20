import React, { useState } from 'react';
import { Layout } from '@/components/layout';
import { useListDocuments, useGetDocument, useExtractDocumentEntities } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { FileText, ScanLine, FileScan, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export default function Ingestion() {
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [extractionView, setExtractionView] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: documents, isLoading: loadingDocs } = useListDocuments({ query: { queryKey: ['documents'] } });
  
  const { data: currentDoc, isLoading: loadingDoc } = useGetDocument(
    selectedDocId || '', 
    { query: { enabled: !!selectedDocId, queryKey: ['document', selectedDocId] } }
  );

  const extractMutation = useExtractDocumentEntities({
    mutation: {
      onSuccess: (data) => {
        toast({
          title: "Extraction Complete",
          description: `Extracted ${data.entitiesExtracted} entities.`,
        });
        queryClient.invalidateQueries({ queryKey: ['document', selectedDocId] });
        setExtractionView(true);
      },
      onError: () => {
        toast({
          title: "Extraction Failed",
          description: "Failed to extract entities.",
          variant: "destructive"
        });
      }
    }
  });

  const handleExtract = () => {
    if (!selectedDocId) return;
    extractMutation.mutate({ id: selectedDocId });
  };

  const getEntityColor = (type: string) => {
    switch (type) {
      case 'Equipment': return 'border-primary bg-primary/20 text-primary';
      case 'Parameter': return 'border-warning bg-warning/20 text-warning';
      case 'Regulation': return 'border-destructive bg-destructive/20 text-destructive';
      default: return 'border-muted bg-muted/20 text-muted-foreground';
    }
  };

  return (
    <Layout>
      <div className="flex h-[calc(100vh-6rem)] gap-6 max-w-[1600px] mx-auto">
        
        {/* Left Panel: Document Bank */}
        <Card className="w-1/3 flex flex-col bg-card border-border">
          <CardHeader className="pb-3 border-b border-border bg-muted/20">
            <CardTitle className="text-sm font-semibold tracking-widest text-muted-foreground flex items-center">
              <FileScan className="w-4 h-4 mr-2" />
              Document Bank
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            <div className="divide-y divide-border/50">
              {loadingDocs ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="p-4 flex gap-3">
                    <Skeleton className="h-10 w-10 rounded bg-muted" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-3/4 bg-muted" />
                      <Skeleton className="h-3 w-1/2 bg-muted" />
                    </div>
                  </div>
                ))
              ) : documents?.map((doc) => (
                <div 
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`p-4 cursor-pointer hover:bg-muted/30 transition-all flex items-start gap-3 border-l-2 ${selectedDocId === doc.id ? 'border-primary bg-muted/20' : 'border-transparent'}`}
                >
                  <div className={`p-2 rounded bg-background border ${selectedDocId === doc.id ? 'border-primary/50 text-primary' : 'border-border text-muted-foreground'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{doc.filename}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="uppercase tracking-wider border border-border px-1 rounded bg-background text-[10px]">{doc.docType}</span>
                      <span>•</span>
                      <span>{doc.entityCount} entities</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right Panel: Document Viewer */}
        <Card className="flex-1 flex flex-col bg-card border-border relative overflow-hidden">
          {selectedDocId ? (
            <>
              <CardHeader className="pb-3 border-b border-border flex flex-row items-center justify-between bg-muted/20">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-primary" />
                  <div>
                    <CardTitle className="text-base text-foreground font-mono">{currentDoc?.filename || 'Loading...'}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Confidence: {(currentDoc?.ocrConfidence || 0) * 100}% • Last updated: {currentDoc?.lastUpdated ? new Date(currentDoc.lastUpdated).toLocaleDateString() : '-'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center space-x-2 border border-border px-3 py-1.5 rounded bg-background">
                    <Switch 
                      id="extraction-mode" 
                      checked={extractionView}
                      onCheckedChange={setExtractionView}
                    />
                    <Label htmlFor="extraction-mode" className="text-xs tracking-wider uppercase cursor-pointer">Extraction View</Label>
                  </div>
                  <Button 
                    onClick={handleExtract}
                    disabled={extractMutation.isPending}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs uppercase tracking-wider font-semibold"
                  >
                    {extractMutation.isPending ? 'Extracting...' : (
                      <>
                        <ScanLine className="w-4 h-4 mr-2" />
                        Extract Entities
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-0 flex flex-col min-h-0">
                {loadingDoc ? (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4 text-muted-foreground">
                      <ScanLine className="w-8 h-8 animate-pulse text-primary" />
                      <span className="text-sm uppercase tracking-widest font-mono">Loading Document...</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col min-h-0 relative">
                    
                    {/* Simulated Document Area */}
                    <div className="flex-1 bg-[#0f172a] m-4 border border-border rounded relative overflow-hidden flex items-center justify-center p-8">
                      <div className="absolute inset-0 pointer-events-none opacity-20 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
                      
                      <div className="relative w-full max-w-2xl bg-white/5 h-full rounded border border-white/10 p-8 font-mono text-sm leading-relaxed text-muted-foreground overflow-auto">
                        {/* Mock document content with entities */}
                        <div className="opacity-60 pointer-events-none whitespace-pre-wrap">
                          {currentDoc?.rawText || `Piping & Instrumentation Diagram - Unit 21\n\nPump 21-P-101B is connected to the main flow line via a 6" pipe. The maximum operating flow is 450 GPM at a discharge pressure of 120 PSI.\n\nAccording to OISD-STD-189 Section 4.2, safety relief valves must be calibrated annually.\n\nMaintenance log indicates high vibration on the outboard bearing during the last run.`}
                        </div>

                        {/* Overlay Bounding Boxes if Extraction View is ON */}
                        {extractionView && currentDoc?.entities && (
                          <div className="absolute inset-0 pointer-events-none">
                            {currentDoc.entities.map(entity => (
                              <div
                                key={entity.id}
                                className={`absolute border-2 bg-opacity-20 flex items-start justify-start p-1 pointer-events-auto group ${getEntityColor(entity.entityType)}`}
                                style={{
                                  top: `${entity.bboxTop}%`,
                                  left: `${entity.bboxLeft}%`,
                                  width: `${entity.bboxW}%`,
                                  height: `${entity.bboxH}%`,
                                }}
                              >
                                <div className="absolute -top-6 left-0 bg-background border border-border px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 text-foreground">
                                  {entity.entityType} • {(entity.confidence * 100).toFixed(0)}%
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Entity List Bottom Panel */}
                    {extractionView && (
                      <div className="h-48 border-t border-border bg-background/50 p-4 overflow-y-auto">
                        <h4 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-3 flex items-center">
                          Extracted Entities ({currentDoc?.entities?.length || 0})
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {currentDoc?.entities?.map(entity => (
                            <div key={entity.id} className={`flex items-center gap-2 border px-2.5 py-1.5 rounded-md text-xs font-mono bg-background ${
                              entity.entityType === 'Equipment' ? 'border-primary/30 text-primary' :
                              entity.entityType === 'Parameter' ? 'border-warning/30 text-warning' :
                              'border-destructive/30 text-destructive'
                            }`}>
                              <span className="font-bold">{entity.label}</span>
                              <span className="opacity-50">|</span>
                              <span className="opacity-70 text-[10px]">{entity.entityType}</span>
                              {entity.confidence > 0.9 ? (
                                <CheckCircle2 className="w-3 h-3 ml-1 text-[#10b981]" />
                              ) : (
                                <AlertCircle className="w-3 h-3 ml-1 text-[#d97706]" />
                              )}
                            </div>
                          ))}
                          {(!currentDoc?.entities || currentDoc.entities.length === 0) && (
                            <span className="text-sm text-muted-foreground font-mono">No entities found.</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground flex-col gap-4">
              <ScanLine className="w-12 h-12 opacity-20" />
              <p className="text-sm uppercase tracking-widest font-mono">Select a document to begin</p>
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
}
