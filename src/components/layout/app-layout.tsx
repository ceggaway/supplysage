'use client';

import React, { useContext } from 'react';
import Header from '@/components/layout/header';
import { SidebarProvider, Sidebar } from '@/components/ui/sidebar';
import ProjectHistory from './project-history';
import { Button } from '../ui/button';
import { PlusCircle } from 'lucide-react';
import { AppContext } from '@/context/app-context';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const context = useContext(AppContext);
  
  if (!context) {
    // This can happen briefly on initial load or if context is missing.
    // You can return a loading spinner or null.
    return null;
  }

  const { 
    projects, 
    activeProjectId, 
    onSelectProject, 
    onCreateProject, 
    onRenameProject,
    onStarProject, 
    onDeleteProject 
  } = context;

  return (
    <SidebarProvider>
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
                onRenameProject={onRenameProject}
                onStarProject={onStarProject}
                onDeleteProject={onDeleteProject}
              />
            </div>
          </div>
        </Sidebar>

        <div className="flex flex-col flex-1">
          <Header />
          <div className="flex-1">
             {children}
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
