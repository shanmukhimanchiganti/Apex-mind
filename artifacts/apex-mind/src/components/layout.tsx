import React from 'react';
import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  UploadCloud, 
  Network, 
  MessageSquareText, 
  ShieldCheck,
  Bell,
  User,
  Settings
} from 'lucide-react';
import { useListNotifications } from '@workspace/api-client-react';

const navItems = [
  { path: '/', label: 'Dashboard Hub', icon: LayoutDashboard },
  { path: '/ingestion', label: 'Ingestion Sandbox', icon: UploadCloud },
  { path: '/graph', label: 'Knowledge Graph', icon: Network },
  { path: '/copilot', label: 'Field Copilot', icon: MessageSquareText },
  { path: '/compliance', label: 'HSE Audit & Compliance', icon: ShieldCheck },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: notifications } = useListNotifications({ query: { queryKey: ['notifications'] } });
  
  const unreadCount = notifications?.filter(n => !n.read).length || 0;

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-foreground selection:bg-primary/30">
      
      {/* Sidebar */}
      <aside className="w-16 lg:w-64 border-r border-border bg-card flex flex-col justify-between flex-shrink-0 transition-all duration-300 z-10">
        <div>
          <div className="h-14 flex items-center justify-center lg:justify-start lg:px-4 border-b border-border bg-card/50 backdrop-blur-sm">
            <Network className="h-6 w-6 text-primary flex-shrink-0" />
            <span className="ml-3 font-bold tracking-wider hidden lg:block text-foreground truncate">
              APEX-MIND
            </span>
          </div>
          <nav className="mt-4 px-2 space-y-1">
            {navItems.map((item) => {
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path} className="block">
                  <div className={`
                    flex items-center px-3 py-2 rounded-md transition-colors cursor-pointer group
                    ${isActive ? 'bg-primary/10 text-primary border border-primary/20' : 'text-muted-foreground hover:bg-muted hover:text-foreground border border-transparent'}
                  `}>
                    <item.icon className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                    <span className="ml-3 text-sm font-medium hidden lg:block tracking-wide">
                      {item.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-border hidden lg:block">
          <div className="text-xs text-muted-foreground font-mono">
            SYS: ONLINE<br/>
            ENV: PROD-SECURE<br/>
            V: 4.2.1-stable
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-14 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between px-4 flex-shrink-0 z-10">
          <div className="flex items-center truncate">
            <h1 className="text-sm font-semibold tracking-widest text-muted-foreground hidden sm:block">
              ASSET PERFORMANCE & ENGINEERING KNOWLEDGE MIND
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors hover:bg-muted rounded-full">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-destructive rounded-full border border-card"></span>
              )}
            </button>
            <button className="p-2 text-muted-foreground hover:text-foreground transition-colors hover:bg-muted rounded-full">
              <Settings className="h-5 w-5" />
            </button>
            <div className="h-8 w-8 rounded bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-mono text-sm font-bold">
              OP
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-background p-4 lg:p-6 relative">
          <div className="absolute inset-0 pointer-events-none opacity-5 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
          {children}
        </main>
      </div>
    </div>
  );
}
