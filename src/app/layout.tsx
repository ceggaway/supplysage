'use client';

import React, { useState, useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import AppLayout from '@/components/layout/app-layout';
import type { Project } from '@/lib/types';
import { mockProjects } from '@/lib/mock-data';
import NewProjectModal from '@/components/modals/new-project-modal';
import DeleteProjectModal from '@/components/modals/delete-project-modal';
import { useToast } from '@/hooks/use-toast';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (projects.length > 0 && !activeProjectId) {
      setActiveProjectId(projects[0].id);
    }
  }, [projects, activeProjectId]);

  const handleSelectProject = (id: string) => {
    setActiveProjectId(id);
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
  
  const handleDeleteProject = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if(project) {
        setProjectToDelete(project);
    }
  };

  const confirmDeleteProject = () => {
    if (projectToDelete) {
      const remainingProjects = projects.filter(p => p.id !== projectToDelete.id);
      setProjects(remainingProjects);
      if (activeProjectId === projectToDelete.id) {
        setActiveProjectId(remainingProjects.length > 0 ? remainingProjects[0].id : null);
      }
      toast({
        title: 'Project Deleted',
        description: `Project "${projectToDelete.name}" has been deleted.`,
        variant: 'destructive',
      });
      setProjectToDelete(null);
    }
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
          onDeleteProject={handleDeleteProject}
        >
          {React.cloneElement(children as React.ReactElement, { 
            projects, 
            activeProjectId,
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
        {projectToDelete && (
          <DeleteProjectModal
            isOpen={!!projectToDelete}
            onClose={() => setProjectToDelete(null)}
            onConfirm={confirmDeleteProject}
            projectName={projectToDelete.name}
          />
        )}
      </body>
    </html>
  );
}
