import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      
      <Card className="w-full max-w-md bg-card/80 backdrop-blur-md border-border">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <div className="text-destructive font-mono text-8xl font-black opacity-20">
              404
            </div>
            
            <h1 className="text-2xl font-bold font-mono tracking-wider text-foreground">
              ROUTE OFFLINE
            </h1>
            
            <p className="text-sm text-muted-foreground font-mono">
              The requested system component is unavailable or outside authorized bounds.
            </p>

            <Link href="/">
              <button className="mt-8 px-6 py-2 bg-primary/20 text-primary border border-primary/30 rounded font-mono text-xs uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors font-bold">
                Return to Hub
              </button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
