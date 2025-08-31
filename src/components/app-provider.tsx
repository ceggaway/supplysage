'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import AppLayout from '@/components/layout/app-layout';
import type { Project } from '@/lib/types';
import { mockProjects } from '@/lib/mock-data';
import NewProjectModal from '@/components/modals/new-project-modal';
import DeleteProjectModal from '@/components/modals/delete-project-modal';
import RenameProjectModal from '@/components/modals/rename-project-modal';
import { useToast } from '@/hooks/use-toast';
import { AppContext } from '@/context/app-context';

export default function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [projectToRename, setProjectToRename] = useState<Project | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const pathSegments = pathname.split('/');
    if (pathSegments.length > 2 && pathSegments[1] === 'project') {
      setActiveProjectId(pathSegments[2]);
    } else {
      setActiveProjectId(null);
    }
  }, [pathname]);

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
  
  const handleRenameProject = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if(project) {
        setProjectToRename(project);
    }
  };

  const confirmRenameProject = (newName: string) => {
    if (projectToRename) {
        setProjects(projects.map(p => 
            p.id === projectToRename.id ? { ...p, name: newName } : p
        ));
        toast({
            title: 'Project Renamed',
            description: `Project has been renamed to "${newName}".`,
        });
        setProjectToRename(null);
    }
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
  
  const contextValue = {
    projects,
    activeProjectId,
    onSelectProject: handleSelectProject,
    onCreateProject: () => setIsNewProjectModalOpen(true),
    onRenameProject: handleRenameProject,
    onStarProject: handleStarProject,
    onDeleteProject: handleDeleteProject,
  };

  return (
    <AppContext.Provider value={contextValue}>
      <AppLayout>
        {children}
      </AppLayout>
      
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
      {projectToRename && (
        <RenameProjectModal
          isOpen={!!projectToRename}
          onClose={() => setProjectToRename(null)}
          onConfirm={confirmRenameProject}
          project={projectToRename}
        />
      )}
    </AppContext.Provider>
  );
}
