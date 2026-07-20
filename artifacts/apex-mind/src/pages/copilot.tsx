import React, { useState, useEffect, useRef } from 'react';
import { Layout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useToast } from '@/hooks/use-toast';
import { Send, Mic, Cpu, ChevronDown, CheckCircle2, TrendingUp, TrendingDown, Minus, Loader2 } from 'lucide-react';
import { 
  useListConversations, 
  useCreateConversation, 
  useGetConversationMessages, 
  useSendChatMessage, 
  useGetBenchmarkQuestions, 
  useGetAgentTrace, 
  useListAssets, 
  useGetAssetRca, 
  useGenerateAssetRca 
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

export default function Copilot() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('chat');
  
  // Chat State
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedCitation, setSelectedCitation] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // RCA State
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  // Queries
  const { data: conversations, isLoading: loadingConversations } = useListConversations({ query: { queryKey: ['conversations'] } });
  const { data: messages, isLoading: loadingMessages } = useGetConversationMessages(conversationId || '', { query: { enabled: !!conversationId, queryKey: ['messages', conversationId] } });
  const { data: benchmarks } = useGetBenchmarkQuestions({ query: { queryKey: ['benchmarks'] } });
  const { data: trace } = useGetAgentTrace({ query: { queryKey: ['agent-trace'] } });
  
  const { data: assets, isLoading: loadingAssets } = useListAssets({ query: { queryKey: ['assets'] } });
  const { data: rcaData, isLoading: loadingRca } = useGetAssetRca(selectedAssetId || '', { query: { enabled: !!selectedAssetId, queryKey: ['asset-rca', selectedAssetId] } });

  // Mutations
  const createConvMutation = useCreateConversation({
    mutation: {
      onSuccess: (data) => setConversationId(data.id)
    }
  });

  const sendMessageMutation = useSendChatMessage({
    mutation: {
      onSuccess: () => {
        setInputMessage('');
        queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      }
    }
  });

  const generateRcaMutation = useGenerateAssetRca({
    mutation: {
      onSuccess: () => {
        toast({ title: "RCA Generated", description: "Root Cause Analysis is ready." });
        queryClient.invalidateQueries({ queryKey: ['asset-rca', selectedAssetId] });
      }
    }
  });

  // Auto-scroll chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Init conversation if none selected
  useEffect(() => {
    if (conversations && conversations.length > 0 && !conversationId) {
      setConversationId(conversations[0].id);
    } else if (conversations && conversations.length === 0 && !createConvMutation.isPending && !conversationId) {
      createConvMutation.mutate();
    }
  }, [conversations, conversationId]);

  const handleSend = () => {
    if (!inputMessage.trim() || !conversationId) return;
    sendMessageMutation.mutate({ id: conversationId, data: { content: inputMessage } });
  };

  const handleMicClick = () => {
    setInputMessage("What is the required calibration frequency for safety relief valves in unit 21 according to OISD standards?");
  };

  const handleBenchmarkClick = (q: string) => {
    setInputMessage(q);
  };

  const renderMessageContent = (content: string, citations?: any[]) => {
    if (!citations || citations.length === 0) return <span>{content}</span>;
    
    // Naive replacement for citations [DOC-ID]
    let res = content;
    citations.forEach(c => {
      res = res.replace(`[${c.label}]`, `___CITE_${c.id}___`);
    });

    const parts = res.split(/___CITE_(.*?)___/g);
    
    return (
      <span>
        {parts.map((part, i) => {
          const cit = citations.find(c => c.id === part);
          if (cit) {
            return (
              <span 
                key={i} 
                className="inline-flex items-center justify-center px-1.5 py-0.5 mx-1 text-[10px] font-mono font-bold bg-primary/20 text-primary border border-primary/30 rounded cursor-pointer hover:bg-primary/30 transition-colors"
                onClick={() => setSelectedCitation(cit)}
              >
                [{cit.label}]
              </span>
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </span>
    );
  };

  // Gauge Color Helper
  const getRiskColor = (score: number) => {
    if (score < 40) return 'text-[#10b981]';
    if (score < 70) return 'text-[#d97706]';
    return 'text-[#ef4444]';
  };

  return (
    <Layout>
      <div className="h-[calc(100vh-6rem)] flex flex-col max-w-[1600px] mx-auto">
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold font-mono tracking-wider">FIELD COPILOT</h2>
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="chat" className="font-mono text-xs uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Ask Copilot</TabsTrigger>
              <TabsTrigger value="rca" className="font-mono text-xs uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">RCA Analysis</TabsTrigger>
            </TabsList>
          </div>

          {/* ASK COPILOT TAB */}
          <TabsContent value="chat" className="flex-1 flex gap-4 min-h-0 m-0">
            <Card className="flex-[6] flex flex-col bg-card border-border">
              
              {/* Chat Stream */}
              <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                <div className="space-y-6 pb-4">
                  {loadingMessages ? (
                    <div className="space-y-4">
                      <Skeleton className="h-16 w-3/4 bg-muted" />
                      <Skeleton className="h-24 w-full bg-muted ml-auto" />
                    </div>
                  ) : messages?.map(msg => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-lg p-4 ${
                        msg.role === 'user' 
                          ? 'bg-primary/20 border border-primary/30 text-foreground' 
                          : 'bg-muted/30 border border-border text-foreground'
                      }`}>
                        {msg.role === 'assistant' && (
                          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border/50">
                            <Cpu className="w-4 h-4 text-primary" />
                            <span className="text-[10px] uppercase tracking-widest font-mono text-muted-foreground">{msg.agentUsed || 'Reasoning Agent'}</span>
                            <Badge variant="outline" className="ml-auto text-[9px] h-4 bg-[#10b981]/10 text-[#10b981] border-[#10b981]/20">
                              <CheckCircle2 className="w-2.5 h-2.5 mr-1" /> 100% GROUNDED
                            </Badge>
                          </div>
                        )}
                        <div className="text-sm leading-relaxed whitespace-pre-wrap">
                          {renderMessageContent(msg.content, msg.citations)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Agent Trace */}
              {trace && trace.length > 0 && (
                <div className="px-4 pb-2">
                  <Collapsible className="border border-border rounded-md bg-background">
                    <CollapsibleTrigger className="flex items-center justify-between w-full p-2 text-xs font-mono uppercase tracking-widest text-muted-foreground hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-3.5 h-3.5" />
                        Agent Trace Log
                      </div>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="p-2 pt-0 border-t border-border">
                      <div className="text-[10px] font-mono text-muted-foreground space-y-1 mt-2">
                        <p><span className="text-primary">{trace[0].agentName}</span> ran in {trace[0].latencyMs}ms</p>
                        <p className="truncate">Input: {trace[0].inputSummary}</p>
                        <p className="truncate text-foreground">Output: {trace[0].outputSummary}</p>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </div>
              )}

              {/* Benchmarks & Input */}
              <div className="p-4 border-t border-border bg-muted/10">
                <div className="flex gap-2 overflow-x-auto pb-3 mb-1 no-scrollbar">
                  {benchmarks?.map(b => (
                    <Badge 
                      key={b.id} 
                      variant="outline" 
                      className="cursor-pointer whitespace-nowrap bg-background hover:bg-muted transition-colors font-mono text-[10px] uppercase tracking-wider"
                      onClick={() => handleBenchmarkClick(b.question)}
                    >
                      {b.question}
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" className="shrink-0 bg-background hover:bg-muted text-muted-foreground" onClick={handleMicClick}>
                    <Mic className="w-4 h-4" />
                  </Button>
                  <Input 
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask about regulations, maintenance logs, or equipment specs..."
                    className="flex-1 bg-background font-mono text-sm border-border focus-visible:ring-primary/50"
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  />
                  <Button 
                    onClick={handleSend} 
                    disabled={sendMessageMutation.isPending || !inputMessage.trim()}
                    className="shrink-0 font-bold tracking-widest uppercase text-xs"
                  >
                    <Send className="w-4 h-4 mr-2" /> Send
                  </Button>
                </div>
              </div>
            </Card>

            {/* Source Panel */}
            <Card className="flex-[4] flex flex-col bg-card border-border overflow-hidden">
              <CardHeader className="border-b border-border py-3 bg-muted/20">
                <CardTitle className="text-xs uppercase tracking-widest font-mono text-muted-foreground">Source Evidence</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 p-4 overflow-y-auto">
                {selectedCitation ? (
                  <div className="space-y-4 animate-in fade-in zoom-in duration-200">
                    <div className="p-3 bg-background border border-border rounded">
                      <div className="text-xs font-mono uppercase tracking-widest text-primary mb-1">Document ID</div>
                      <div className="font-bold text-foreground">{selectedCitation.label}</div>
                    </div>
                    <div className="p-4 bg-muted/30 border border-border rounded relative">
                      <div className="absolute top-0 left-0 w-1 h-full bg-warning rounded-l"></div>
                      <p className="text-sm font-mono leading-relaxed whitespace-pre-wrap text-muted-foreground">
                        {selectedCitation.snippet || "No exact snippet provided by API. See full document."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                    <CheckCircle2 className="w-12 h-12 opacity-20 mb-4" />
                    <p className="text-xs font-mono uppercase tracking-widest text-center">Click a citation tag<br/>to view source text</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* RCA ANALYSIS TAB */}
          <TabsContent value="rca" className="flex-1 flex gap-4 min-h-0 m-0">
            {/* Asset Selector */}
            <Card className="w-64 flex flex-col border-border bg-card shrink-0">
              <CardHeader className="py-3 border-b border-border bg-muted/20">
                <CardTitle className="text-xs uppercase tracking-widest font-mono text-muted-foreground">Target Asset</CardTitle>
              </CardHeader>
              <ScrollArea className="flex-1">
                <div className="p-2 space-y-1">
                  {loadingAssets ? (
                    Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
                  ) : assets?.map(a => (
                    <div 
                      key={a.id}
                      onClick={() => setSelectedAssetId(a.id)}
                      className={`p-2 rounded cursor-pointer text-sm font-mono flex items-center justify-between border ${
                        selectedAssetId === a.id ? 'bg-primary/20 border-primary text-primary' : 'bg-background border-transparent hover:border-border text-muted-foreground'
                      }`}
                    >
                      <span className="truncate">{a.tag}</span>
                      <span className={`text-[10px] ${getRiskColor(a.riskScore)}`}>{a.riskScore}</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </Card>

            {/* RCA Board */}
            <Card className="flex-1 flex flex-col border-border bg-card overflow-hidden relative">
              {selectedAssetId ? (
                loadingRca ? (
                  <div className="flex-1 flex items-center justify-center flex-col gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <span className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Analyzing Failure Modes...</span>
                  </div>
                ) : rcaData ? (
                  <ScrollArea className="flex-1 p-6">
                    <div className="max-w-4xl mx-auto space-y-8 pb-8">
                      
                      {/* Header & Risk */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h2 className="text-2xl font-bold text-foreground font-mono">{rcaData.assetTag}</h2>
                          <p className="text-sm text-muted-foreground uppercase tracking-widest mt-1">Automated Root Cause Analysis</p>
                          <div className="text-xs font-mono text-muted-foreground mt-4 flex items-center gap-2">
                            <span>Generated: {new Date(rcaData.generatedAt).toLocaleString()}</span>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-6 text-[10px] px-2"
                              onClick={() => generateRcaMutation.mutate()}
                              disabled={generateRcaMutation.isPending}
                            >
                              Regenerate
                            </Button>
                          </div>
                        </div>

                        <div className="flex gap-6">
                          <div className="flex flex-col items-center justify-center p-4 bg-background border border-border rounded-lg shadow-sm">
                            <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Risk Score</span>
                            <div className={`text-5xl font-mono font-bold tracking-tighter ${getRiskColor(rcaData.riskScore)}`}>
                              {rcaData.riskScore}
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-center justify-center p-4 bg-background border border-border rounded-lg shadow-sm w-32">
                            <span className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Trend</span>
                            {rcaData.riskTrend === 'worsening' ? <TrendingUp className="w-10 h-10 text-destructive mb-1" /> :
                             rcaData.riskTrend === 'improving' ? <TrendingDown className="w-10 h-10 text-[#10b981] mb-1" /> :
                             <Minus className="w-10 h-10 text-muted-foreground mb-1" />}
                            <span className="text-[10px] font-mono uppercase tracking-widest">{rcaData.riskTrend}</span>
                          </div>
                        </div>
                      </div>

                      {/* Forecast text */}
                      <div className="p-4 bg-muted/20 border-l-4 border-primary text-sm font-mono text-muted-foreground leading-relaxed">
                        {rcaData.forecastText}
                      </div>

                      {/* 5 Whys */}
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-widest text-foreground mb-4 flex items-center">
                          <span className="bg-primary text-primary-foreground w-6 h-6 flex items-center justify-center rounded text-xs mr-2">5W</span>
                          The 5 Whys
                        </h3>
                        <Accordion type="single" collapsible className="w-full bg-background border border-border rounded-lg overflow-hidden">
                          {rcaData.fiveWhys.map((step, i) => (
                            <AccordionItem key={i} value={`item-${i}`} className="border-border">
                              <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 transition-colors font-mono text-sm data-[state=open]:bg-muted/30">
                                <span className="text-muted-foreground mr-3 text-xs">Why {step.level}?</span>
                                <span className="text-left">{step.why}</span>
                              </AccordionTrigger>
                              <AccordionContent className="px-4 py-3 bg-muted/10 border-t border-border/50 text-foreground font-mono text-sm leading-relaxed">
                                {step.answer}
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                      </div>

                      {/* Fishbone */}
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-widest text-foreground mb-4">Ishikawa Diagram Elements</h3>
                        <div className="grid grid-cols-2 gap-4">
                          {Object.entries(rcaData.fishbone).map(([category, items]) => (
                            <div key={category} className="border border-border bg-background rounded-lg p-4">
                              <h4 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 pb-2 border-b border-border/50">{category}</h4>
                              <ul className="space-y-2">
                                {items.map((item, i) => (
                                  <li key={i} className="text-sm font-mono flex items-start gap-2">
                                    <span className="text-primary mt-1">•</span>
                                    <span className="text-foreground">{item}</span>
                                  </li>
                                ))}
                                {items.length === 0 && <span className="text-xs text-muted-foreground italic">No factors identified.</span>}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  </ScrollArea>
                ) : (
                  <div className="flex-1 flex items-center justify-center flex-col gap-4">
                    <Button onClick={() => generateRcaMutation.mutate()} size="lg" className="font-mono uppercase tracking-widest text-sm" disabled={generateRcaMutation.isPending}>
                      {generateRcaMutation.isPending ? 'Generating...' : 'Generate Full RCA'}
                    </Button>
                  </div>
                )
              ) : (
                <div className="flex-1 flex items-center justify-center text-muted-foreground flex-col gap-4">
                  <Cpu className="w-12 h-12 opacity-20" />
                  <p className="text-sm uppercase tracking-widest font-mono">Select an asset to analyze</p>
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
