'use client';

import { FileText, MoreVertical } from 'lucide-react';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuAction,
} from '@/components/ui/sidebar';
import { mockProjects } from '@/lib/mock-data';

export default function ProjectHistory() {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Recent Projects</SidebarGroupLabel>
      <SidebarMenu>
        {mockProjects.map((project) => (
          <SidebarMenuItem key={project.id}>
            <SidebarMenuButton
              isActive={project.id === 'proj-1'} // Example of active state
              tooltip={project.name}
            >
              <FileText />
              <span>{project.name}</span>
            </SidebarMenuButton>
            <SidebarMenuAction
              aria-label="More options"
              showOnHover
            >
              <MoreVertical />
            </SidebarMenuAction>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
