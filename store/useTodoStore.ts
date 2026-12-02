import { create } from 'zustand';
interface TodoState {
  page: number;
  search: string;
  editingId: number | null;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setEditingId: (id: number | null) => void;
}

export const useTodoStore=create<TodoState>((set)=>({
    page:1,
    search:"",
    editingId:null,

    setPage:(page)=>set({page}),
    setSearch:(search)=>set({search,page:1}),
    setEditingId:(editingId)=>set({editingId})

}))