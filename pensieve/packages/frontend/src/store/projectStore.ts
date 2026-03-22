import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Project, Page, PageModule, Platform, GlobalStyles } from '@/types';
import { DEFAULT_GLOBAL_STYLES, STORAGE_KEYS } from '@/constants';

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  currentPage: Page | null;

  createProject: (name: string, platform: Platform) => Project;
  updateProject: (id: string, data: Partial<Omit<Project, 'id'>>) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => Project | null;
  setCurrentProject: (id: string | null) => void;

  addPage: (projectId: string, name: string, route: string) => Page | null;
  deletePage: (projectId: string, pageId: string) => void;
  setCurrentPage: (pageId: string | null) => void;

  addModule: (pageId: string, module: Partial<PageModule> & { name: string; code: string }) => void;
  updateModule: (pageId: string, moduleId: string, data: Partial<PageModule>) => void;
  deleteModule: (pageId: string, moduleId: string) => void;
  reorderModules: (pageId: string, moduleIds: string[]) => void;

  updateGlobalStyles: (projectId: string, styles: Partial<GlobalStyles>) => void;
}

function createDefaultModule(data: Partial<PageModule> & { name: string; code: string }, order: number): PageModule {
  return {
    id: uuidv4(),
    name: data.name,
    type: data.type ?? 'custom',
    code: data.code,
    visible: data.visible ?? true,
    properties: data.properties ?? {},
    prompt: data.prompt,
    order,
    createdAt: new Date().toISOString(),
  };
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],
      currentProject: null,
      currentPage: null,

      createProject: (name, platform) => {
        const now = new Date().toISOString();
        const project: Project = {
          id: uuidv4(),
          name,
          platform,
          createdAt: now,
          updatedAt: now,
          pages: [
            {
              id: uuidv4(),
              name: 'Home',
              route: '/',
              modules: [],
            },
          ],
          globalStyles: { ...DEFAULT_GLOBAL_STYLES },
        };
        set((state) => ({
          projects: [...state.projects, project],
          currentProject: project,
          currentPage: project.pages[0],
        }));
        return project;
      },

      updateProject: (id, data) => {
        set((state) => {
          const projects = state.projects.map((p) =>
            p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p,
          );
          const currentProject =
            state.currentProject?.id === id
              ? projects.find((p) => p.id === id) ?? null
              : state.currentProject;
          return { projects, currentProject };
        });
      },

      deleteProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          currentProject: state.currentProject?.id === id ? null : state.currentProject,
          currentPage:
            state.currentProject?.id === id ? null : state.currentPage,
        }));
      },

      duplicateProject: (id) => {
        const state = get();
        const source = state.projects.find((p) => p.id === id);
        if (!source) return null;

        const now = new Date().toISOString();
        const duplicate: Project = {
          ...structuredClone(source),
          id: uuidv4(),
          name: `${source.name} (Copy)`,
          createdAt: now,
          updatedAt: now,
          pages: source.pages.map((page) => ({
            ...page,
            id: uuidv4(),
            modules: page.modules.map((m) => ({
              ...m,
              id: uuidv4(),
              createdAt: now,
            })),
          })),
        };

        set((state) => ({
          projects: [...state.projects, duplicate],
        }));
        return duplicate;
      },

      setCurrentProject: (id) => {
        if (!id) {
          set({ currentProject: null, currentPage: null });
          return;
        }
        const project = get().projects.find((p) => p.id === id) ?? null;
        set({
          currentProject: project,
          currentPage: project?.pages[0] ?? null,
        });
      },

      addPage: (projectId, name, route) => {
        const page: Page = {
          id: uuidv4(),
          name,
          route,
          modules: [],
        };

        set((state) => {
          const projects = state.projects.map((p) =>
            p.id === projectId
              ? { ...p, pages: [...p.pages, page], updatedAt: new Date().toISOString() }
              : p,
          );
          const currentProject =
            state.currentProject?.id === projectId
              ? projects.find((p) => p.id === projectId) ?? null
              : state.currentProject;
          return { projects, currentProject, currentPage: page };
        });
        return page;
      },

      deletePage: (projectId, pageId) => {
        set((state) => {
          const projects = state.projects.map((p) => {
            if (p.id !== projectId) return p;
            return {
              ...p,
              pages: p.pages.filter((pg) => pg.id !== pageId),
              updatedAt: new Date().toISOString(),
            };
          });
          const currentProject =
            state.currentProject?.id === projectId
              ? projects.find((p) => p.id === projectId) ?? null
              : state.currentProject;
          const currentPage =
            state.currentPage?.id === pageId
              ? currentProject?.pages[0] ?? null
              : state.currentPage;
          return { projects, currentProject, currentPage };
        });
      },

      setCurrentPage: (pageId) => {
        if (!pageId) {
          set({ currentPage: null });
          return;
        }
        const project = get().currentProject;
        if (!project) return;
        const page = project.pages.find((p) => p.id === pageId) ?? null;
        set({ currentPage: page });
      },

      addModule: (pageId, moduleData) => {
        set((state) => {
          const updatePages = (pages: Page[]): Page[] =>
            pages.map((page) => {
              if (page.id !== pageId) return page;
              const newModule = createDefaultModule(moduleData, page.modules.length);
              return { ...page, modules: [...page.modules, newModule] };
            });

          const projects = state.projects.map((p) => ({
            ...p,
            pages: updatePages(p.pages),
            updatedAt: new Date().toISOString(),
          }));

          const currentProject = state.currentProject
            ? projects.find((p) => p.id === state.currentProject!.id) ?? null
            : null;
          const currentPage = currentProject
            ? currentProject.pages.find((pg) => pg.id === pageId) ?? state.currentPage
            : state.currentPage;

          return { projects, currentProject, currentPage };
        });
      },

      updateModule: (pageId, moduleId, data) => {
        set((state) => {
          const updatePages = (pages: Page[]): Page[] =>
            pages.map((page) => {
              if (page.id !== pageId) return page;
              return {
                ...page,
                modules: page.modules.map((m) =>
                  m.id === moduleId ? { ...m, ...data } : m,
                ),
              };
            });

          const projects = state.projects.map((p) => ({
            ...p,
            pages: updatePages(p.pages),
            updatedAt: new Date().toISOString(),
          }));

          const currentProject = state.currentProject
            ? projects.find((p) => p.id === state.currentProject!.id) ?? null
            : null;
          const currentPage = currentProject
            ? currentProject.pages.find((pg) => pg.id === pageId) ?? state.currentPage
            : state.currentPage;

          return { projects, currentProject, currentPage };
        });
      },

      deleteModule: (pageId, moduleId) => {
        set((state) => {
          const updatePages = (pages: Page[]): Page[] =>
            pages.map((page) => {
              if (page.id !== pageId) return page;
              return {
                ...page,
                modules: page.modules
                  .filter((m) => m.id !== moduleId)
                  .map((m, i) => ({ ...m, order: i })),
              };
            });

          const projects = state.projects.map((p) => ({
            ...p,
            pages: updatePages(p.pages),
            updatedAt: new Date().toISOString(),
          }));

          const currentProject = state.currentProject
            ? projects.find((p) => p.id === state.currentProject!.id) ?? null
            : null;
          const currentPage = currentProject
            ? currentProject.pages.find((pg) => pg.id === pageId) ?? state.currentPage
            : state.currentPage;

          return { projects, currentProject, currentPage };
        });
      },

      reorderModules: (pageId, moduleIds) => {
        set((state) => {
          const updatePages = (pages: Page[]): Page[] =>
            pages.map((page) => {
              if (page.id !== pageId) return page;
              const reordered = moduleIds
                .map((id, index) => {
                  const mod = page.modules.find((m) => m.id === id);
                  return mod ? { ...mod, order: index } : null;
                })
                .filter((m): m is PageModule => m !== null);
              return { ...page, modules: reordered };
            });

          const projects = state.projects.map((p) => ({
            ...p,
            pages: updatePages(p.pages),
            updatedAt: new Date().toISOString(),
          }));

          const currentProject = state.currentProject
            ? projects.find((p) => p.id === state.currentProject!.id) ?? null
            : null;
          const currentPage = currentProject
            ? currentProject.pages.find((pg) => pg.id === pageId) ?? state.currentPage
            : state.currentPage;

          return { projects, currentProject, currentPage };
        });
      },

      updateGlobalStyles: (projectId, styles) => {
        set((state) => {
          const projects = state.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  globalStyles: { ...(p.globalStyles ?? DEFAULT_GLOBAL_STYLES), ...styles },
                  updatedAt: new Date().toISOString(),
                }
              : p,
          );
          const currentProject =
            state.currentProject?.id === projectId
              ? projects.find((p) => p.id === projectId) ?? null
              : state.currentProject;
          return { projects, currentProject };
        });
      },
    }),
    {
      name: STORAGE_KEYS.PROJECTS,
    },
  ),
);
