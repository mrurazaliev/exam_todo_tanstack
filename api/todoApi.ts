import axios from 'axios';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';

export interface Todo {
  id: number;
  name: string;
  description: string | null;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  userId: number | null;
  images: IImage[];
}

interface IImage {
     id: number;
      url: string
     }
export interface TodosResponse {
  data: Todo[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface AddTodo {
  name: string;
  description: string;
  images: FileList;
}

export interface EditTodo {
  id: number;
  name: string;
  description: string;
  userId: number;
  isCompleted: boolean;
  priority: Todo['priority'];
}

export const USER_ID = 1;
 

const api = axios.create({
  baseURL: 'https://to-dos-api.softclub.tj',
});

// GET
export const useGetTodosQuery = (search: string) =>
  useQuery({
    queryKey: ['todos', search],
    queryFn: async () => {
      const { data } = await api.get<TodosResponse>('/api/todos', {
        params: { search: search  },
      });
      return data;
    },
  });

// DELETE
export const useDeleteTodoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => api.delete(`/api/todos/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  });
};

// POST
export const useAddTodoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newTodo: AddTodo) => {
      const formData = new FormData();
      formData.append('name', newTodo.name);
      formData.append('description', newTodo.description);
      formData.append('userId', String(USER_ID));
      Array.from(newTodo.images).forEach((file) => formData.append('images', file));

      return api.post('/api/todos', formData);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  });
};


// PUT
 export const useEditTodoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...body }: EditTodo) => api.put(`/api/todos/${id}`, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  });
};

export const useGetTodoByIdQuery = (search: string,id:number) =>
  useQuery({
    queryKey: ['todos', search,],
    queryFn: async (id) => {
      const { data } = await api.get<TodosResponse>(`/api/todos/${id}`);
      return data;
    },
  });