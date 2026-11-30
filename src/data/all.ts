/** Every project with its own page, in the order they are listed. */
import { projects } from './projects';
import { extraProjects } from './projects-extra';
export type { Project } from './projects';
export const allProjects = [...projects, ...extraProjects];
