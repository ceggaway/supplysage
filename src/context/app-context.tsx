'use client';

import { createContext } from 'react';
import type { Project } from '@/lib/types';

type AppContextType = {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onRenameProject: (projectId: string) => void;
  onStarProject: (id: string, color: string | null) => void;
  onDeleteProject: (id: string) => void;
};

export const AppContext = createContext<AppContextType | null>(null);
