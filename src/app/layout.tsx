'use client';

import React from 'react';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import AppLayout from '@/components/layout/app-layout';
import { useState, useEffect } from 'react';
import type { Project } from '@/lib/types';
import { mockProjects } from '@/lib/mock-data';
import NewProjectModal from '@/components/modals/new-project-modal';
import { useToast } from '@/hooks/use-toast';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(mockProjects[0].id);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const { toast } = useToast();

  const handleSelectProject = (id: string) => {
    setActiveProjectId(id);
    // In a real app with routing, this would navigate.
    // For now, it just updates the state.
  };

  const handleCreateProject = (projectName: string) => {
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name: projectName,
      lastActivity: 'Just now',
      starColor: null,
    };
    setProjects(prev => [newProject, ...prev]);
    setActiveProjectId(newProject.id);
    setIsNewProjectModalOpen(false);
    toast({
      title: 'Project Created',
      description: `New project "${projectName}" has been successfully created.`,
    });
  };

  const handleStarProject = (projectId: string, color: string | null) => {
    setProjects(projects.map(p => p.id === projectId ? { ...p, starColor: color } : p));
  };


  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AppLayout
          projects={projects}
          activeProjectId={activeProjectId}
          onSelectProject={handleSelectProject}
          onCreateProject={() => setIsNewProjectModalOpen(true)}
          onStarProject={handleStarProject}
        >
          {React.cloneElement(children as React.ReactElement, { 
            projects, 
            activeProjectId, 
            onStarProject: handleStarProject, 
            setProjects 
          })}
        </AppLayout>
        <Toaster />
        {isNewProjectModalOpen && (
          <NewProjectModal
            isOpen={isNewProjectModalOpen}
            onClose={() => setIsNewProjectModalOpen(false)}
            onCreate={handleCreateProject}
          />
        )}
      </body>
    </html>
  );
}
