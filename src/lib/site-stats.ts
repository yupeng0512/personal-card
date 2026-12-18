import workspaceData from '../data/workspace-data.json';
import { getAllNotes } from './notes';
import { getAllProjects } from './projects';

export interface SiteStats {
  projectCount: number;
  productionCount: number;
  notesCount: number;
  skillsCount: number;
}

export function getSiteStats(): SiteStats {
  const projects = getAllProjects();
  const notesCount = getAllNotes().length;
  const skillsCount = Array.isArray(workspaceData.skills) ? workspaceData.skills.length : 0;
  return {
    projectCount: projects.length,
    productionCount: projects.filter(project => project.status === 'production').length,
    notesCount,
    skillsCount,
  };
}
