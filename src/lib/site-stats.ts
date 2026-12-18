import notesData from '../data/notes-data.json';
import workspaceData from '../data/workspace-data.json';
import { getAllProjects } from './projects';

export interface SiteStats {
  projectCount: number;
  productionCount: number;
  notesCount: number;
  skillsCount: number;
}

const notesRecord = notesData as {
  stats?: { totalNotes?: number };
  notes?: unknown[];
};

export function getSiteStats(): SiteStats {
  const projects = getAllProjects();
  const notesCount = notesRecord.stats?.totalNotes ?? notesRecord.notes?.length ?? 0;
  const skillsCount = Array.isArray(workspaceData.skills) ? workspaceData.skills.length : 0;
  return {
    projectCount: projects.length,
    productionCount: projects.filter(project => project.status === 'production').length,
    notesCount,
    skillsCount,
  };
}
