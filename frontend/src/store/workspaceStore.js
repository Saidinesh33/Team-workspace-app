import { create } from 'zustand';

export const useWorkspaceStore = create((set) => ({
  activeWorkspace: null,
  activeChannel: null,
  sidebarOpen: true,

  setActiveWorkspace: (workspace) =>
    set({ activeWorkspace: workspace, activeChannel: null }),

  setActiveChannel: (channel) => set({ activeChannel: channel }),

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
