'use client';

import React from 'react';
import Header from '@/components/layout/header';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import ProjectHistory from './project-history';
import { Button } from '../ui/button';
import { PlusCircle } from 'lucide-react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  // Use a cookie to get the default open state of the sidebar.
  // We can't use localStorage on the server.
  const defaultOpen =
    typeof document !== 'undefined'
      ? document.cookie.includes('sidebar_state=true')
      : true;
      
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div className="flex min-h-screen">
        <Sidebar collapsible="offcanvas">
          <div className="flex-1 overflow-y-auto">
            <div className="p-4">
              <Button className="w-full">
                <PlusCircle className="mr-2" />
                New Project
              </Button>
            </div>
            <ProjectHistory />
          </div>
        </Sidebar>

        <div className="flex flex-col flex-1">
          <Header />
          <SidebarInset>
            {children}
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
