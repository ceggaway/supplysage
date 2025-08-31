'use client';

import React from 'react';
import { FileText, MoreVertical, Star, CheckCircle, Flag, Clock, Archive, Trash2, Edit } from 'lucide-react';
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
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { type Project } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';

export const starOptions = {
  'Important': { color: 'hsl(var(--chart-1))', icon: Flag },
  'Urgent': { color: 'hsl(var(--destructive))', icon: Clock },
  'Keep In View': { color: 'hsl(var(--chart-4))', icon: CheckCircle },
  'Flagged': { color: 'hsl(var(--chart-2))', icon: Flag },
  'Archived': { color: 'hsl(var(--muted-foreground))', icon: Archive },
};

type StarLabel = keyof typeof starOptions;

type ProjectHistoryProps = {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onRenameProject: (id: string) => void;
  onStarProject: (id: string, color: string | null) => void;
  onDeleteProject: (id: string) => void;
};

export default function ProjectHistory({
  projects,
  activeProjectId,
  onSelectProject,
  onRenameProject,
  onStarProject,
  onDeleteProject,
}: ProjectHistoryProps) {

  const getStarIcon = (color: string | null | undefined) => {
    if (!color) return FileText;
    const starOption = Object.values(starOptions).find(opt => opt.color === color);
    return starOption ? starOption.icon : FileText;
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Recent Projects</SidebarGroupLabel>
      <SidebarMenu>
        {projects.map((project) => {
          const StarIcon = getStarIcon(project.starColor);
          const isActive = project.id === activeProjectId;
          return (
            <SidebarMenuItem
              key={project.id}
              className="group/item"
              style={
                {
                  '--project-star-color': project.starColor || 'transparent',
                } as React.CSSProperties
              }
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <SidebarMenuButton
                    isActive={isActive}
                    onClick={() => onSelectProject(project.id)}
                    className={cn(
                      isActive 
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : cn(
                          'group-hover/item:bg-sidebar-accent/50',
                           project.starColor ? 'bg-[--project-star-color] bg-opacity-10 hover:bg-[--project-star-color] hover:bg-opacity-20' : ''
                      )
                    )}
                  >
                    <StarIcon className={cn('text-muted-foreground', project.starColor && 'text-[--project-star-color]')} />
                    <span>{project.name}</span>
                  </SidebarMenuButton>
                </TooltipTrigger>
                <TooltipContent side="right" align="center" className="bg-background text-foreground border-border">
                  {project.name}
                </TooltipContent>
              </Tooltip>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuAction aria-label="More options" showOnHover>
                    <MoreVertical />
                  </SidebarMenuAction>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" side="right">
                   <DropdownMenuItem onClick={() => onRenameProject(project.id)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Rename Project
                    </DropdownMenuItem>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Star className="mr-2 h-4 w-4" />
                      Star Project
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent>
                        {Object.entries(starOptions).map(([label, { color, icon: Icon }]) => (
                          <DropdownMenuItem key={label} onClick={() => onStarProject(project.id, color)}>
                            <Icon className="mr-2 h-4 w-4" style={{ color }}/>
                            {label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>
                  {project.starColor && (
                    <DropdownMenuItem onClick={() => onStarProject(project.id, null)}>
                       <Trash2 className="mr-2 h-4 w-4" />
                      Remove Star
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                   <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive" onClick={() => onDeleteProject(project.id)}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Project
                    </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
