import { useActionState } from 'react';
import { QueryKey } from '../../node_modules/@tanstack/query-core/src/types';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import axios from 'axios';

export interface Todo{
      id: number,
      name: string,
      description: string | null,
      isCompleted: boolean,
      dueDate: string,
      createdAt: string,
      updatedAt: string,
      userId: number,
      owner: IOwner,
      images: IImage[],
     priority: 'low' | 'medium' | 'high';
}

interface IImage{
         
          id: number,
          url: string
        
}
interface IOwner{
     
        id: number,
        name: string
      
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
export const PAGE_SIZE = 5;

const api=axios.create({
    baseURL:'https://to-dos-api.softclub.tj'
})

// GET
export const useGetTodosQuery = (page: number, search: string) =>
  useQuery({
    queryKey: ['todos', page, search],
    queryFn: async () => {
      const { data } = await api.get<TodosResponse>('/api/todos', {
        params: { page, pageSize: PAGE_SIZE, search: search || undefined },
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });

    export const useDeleteTodoMutation=()=>{
        const queryClient=useQueryClient()

        return useMutation({
            mutationFn:async(id:number)=>api.delete(`/api/todos/${id}`),
            onSuccess: ()=>queryClient.invalidateQueries({queryKey:['todos']})
        })
    }

    //post

    export const useAddTodoMutation=()=>{
        const queryClient=useQueryClient()

        return useMutation({
               mutationFn:async(newUser:AddTodo)=>{
                const formData= new FormData()
                formData.append('name',newUser.name)
                formData.append('description',newUser.description)
                formData.append('userId',String(USER_ID))
               Array.from(newUser.images).forEach((elem)=>formData.append('images',elem))

               return api.post('/api/todos/',formData)
            } ,
            onSuccess:()=>queryClient.invalidateQueries({queryKey:['todos']})
            })

    }

    // PUT
export const useEditTodoMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...body }: EditTodo) => api.put(`/api/todos/${id}`, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
  });
};