import { create } from 'zustand';

interface TodoState {
  search: string;
  editingId: number | null;
  setSearch: (search: string) => void;
  setEditingId: (id: number | null) => void;
}

export const useTodoStore = create<TodoState>()((set) => ({
  search: '',
  editingId: null,

  setSearch: (search) => set({ search }),
  setEditingId: (editingId) => set({ editingId }),
}));
