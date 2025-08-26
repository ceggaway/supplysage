'use client';

import React from 'react';
import Header from '@/components/layout/header';
import { SidebarProvider, Sidebar } from '@/components/ui/sidebar';
import ProjectHistory from './project-history';
import { Button } from '../ui/button';
import { PlusCircle } from 'lucide-react';
import type { Project } from '@/lib/types';

export default function AppLayout({
  children,
  projects,
  activeProjectId,
  onSelectProject,
  onCreateProject,
  onStarProject,
}: {
  children: React.ReactNode;
  projects: Project[];
  activeProjectId: string;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onStarProject: (id: string, color: string | null) => void;
}) {
  const defaultOpen =
    typeof document !== 'undefined'
      ? document.cookie.includes('sidebar_state=true')
      : true;

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <div className="flex min-h-screen bg-muted/30">
        <Sidebar>
          <div className="flex flex-col h-full">
            <div className="p-4">
              <Button className="w-full" onClick={onCreateProject}>
                <PlusCircle className="mr-2" />
                New Project
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <ProjectHistory
                projects={projects}
                activeProjectId={activeProjectId}
                onSelectProject={onSelectProject}
                onStarProject={onStarProject}
              />
            </div>
          </div>
        </Sidebar>

        <div className="flex flex-col flex-1">
          <Header />
          <div className="flex-1">{children}</div>
        </div>
      </div>
    </SidebarProvider>
  );
}
