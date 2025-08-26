'use client';

import React, { useState } from 'react';
import { FileText, MoreVertical, Star, CheckCircle, Flag, Clock, Archive } from 'lucide-react';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DropdownMenuPortal,
} from '@/components/ui/dropdown-menu';
import { mockProjects, type Project } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const starColors = {
  Important: 'hsl(var(--chart-1))',
  Urgent: 'hsl(var(--destructive))',
  KIV: 'hsl(var(--chart-4))',
  Flagged: 'hsl(var(--chart-2))',
  Archived: 'hsl(var(--muted-foreground))',
};

type StarColor = keyof typeof starColors | null;

export default function ProjectHistory() {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [activeProjectId, setActiveProjectId] = useState('proj-1');

  const handleStarProject = (projectId: string, color: StarColor) => {
    setProjects(
      projects.map((p) => (p.id === projectId ? { ...p, starColor: color ? starColors[color] : null } : p))
    );
  };
  
  const handleSelectProject = (projectId: string) => {
    setActiveProjectId(projectId);
    // In a real app, you'd navigate to `/project/${projectId}` here
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Recent Projects</SidebarGroupLabel>
      <SidebarMenu>
        {projects.map((project) => (
          <SidebarMenuItem
            key={project.id}
            className="group/item"
            style={
              {
                '--project-star-color': project.starColor,
              } as React.CSSProperties
            }
          >
            <SidebarMenuButton
              isActive={project.id === activeProjectId}
              tooltip={project.name}
              onClick={() => handleSelectProject(project.id)}
              className={cn(
                'group-hover/item:bg-accent/50',
                project.starColor && 'bg-[--project-star-color] bg-opacity-10'
              )}
            >
              {project.starColor ? <Star className="text-[--project-star-color] fill-[--project-star-color]" /> : <FileText />}
              <span>{project.name}</span>
            </SidebarMenuButton>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuAction aria-label="More options" showOnHover>
                  <MoreVertical />
                </SidebarMenuAction>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="right">
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Star className="mr-2 h-4 w-4" />
                    Star Project
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem onClick={() => handleStarProject(project.id, 'Important')}>
                        <Flag className="mr-2 h-4 w-4 text-[--important-color]" style={{'--important-color': starColors.Important} as React.CSSProperties} />
                        Important
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStarProject(project.id, 'Urgent')}>
                         <Clock className="mr-2 h-4 w-4 text-[--urgent-color]" style={{'--urgent-color': starColors.Urgent} as React.CSSProperties} />
                        Urgent
                      </DropdownMenuItem>
                       <DropdownMenuItem onClick={() => handleStarProject(project.id, 'KIV')}>
                         <CheckCircle className="mr-2 h-4 w-4 text-[--kiv-color]" style={{'--kiv-color': starColors.KIV} as React.CSSProperties} />
                        Keep In View
                      </DropdownMenuItem>
                       <DropdownMenuItem onClick={() => handleStarProject(project.id, 'Flagged')}>
                         <Flag className="mr-2 h-4 w-4 text-[--flagged-color]" style={{'--flagged-color': starColors.Flagged} as React.CSSProperties} />
                        Flagged
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStarProject(project.id, 'Archived')}>
                         <Archive className="mr-2 h-4 w-4 text-[--archived-color]" style={{'--archived-color': starColors.Archived} as React.CSSProperties} />
                        Archived
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                {project.starColor && (
                  <DropdownMenuItem onClick={() => handleStarProject(project.id, null)}>
                    Remove Star
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
