'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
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
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const pathSegments = pathname.split('/');
    if (pathSegments.length > 2 && pathSegments[1] === 'project') {
      setActiveProjectId(pathSegments[2]);
    } else if (projects.length > 0 && !pathname.startsWith('/project/')) {
       // If on the root path, and we have projects, auto-select the first one.
       // router.push(`/project/${projects[0].id}`);
       setActiveProjectId(null);
    } else {
       setActiveProjectId(null);
    }
  }, [pathname, projects, router]);


  const handleSelectProject = (id: string) => {
    router.push(`/project/${id}`);
  };

  const handleCreateProject = (projectName: string) => {
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name: projectName,
      lastActivity: 'Just now',
      starColor: null,
    };
    setProjects(prev => [newProject, ...prev]);
    setIsNewProjectModalOpen(false);
    toast({
      title: 'Project Created',
      description: `New project "${projectName}" has been successfully created.`,
    });
    router.push(`/project/${newProject.id}`);
  };
  
  const handleDeleteProject = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if(project) {
        setProjectToDelete(project);
    }
  };

  const confirmDeleteProject = () => {
    if (projectToDelete) {
      const isDeletingActiveProject = activeProjectId === projectToDelete.id;
      const remainingProjects = projects.filter(p => p.id !== projectToDelete.id);
      setProjects(remainingProjects);
      
      if (isDeletingActiveProject) {
        if (remainingProjects.length > 0) {
          router.push(`/project/${remainingProjects[0].id}`);
        } else {
          router.push('/');
        }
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
           {React.cloneElement(children as React.ReactElement, { projects })}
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
