'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  useGetTodosQuery,
  useDeleteTodoMutation,
  useEditTodoMutation,
  useAddTodoMutation,
  USER_ID,
  type Todo,
} from '@/api/todoApi';
import { useTodoStore } from '@/store/useTodoStore';


const todoSchema = z.object({
  name: z.string().min(3, 'Min 3 words'),
  description: z.string().min(1, 'Description required'),
});

const addSchema = todoSchema.extend({
  images: z.custom<FileList>((files) => (files as FileList)?.length > 0, 'Add photo'),
});

type AddFormData = z.infer<typeof addSchema>;
type EditFormData = z.infer<typeof todoSchema>;

export default function Home() {
 
  const search = useTodoStore((s) => s.search);
  const editingId = useTodoStore((s) => s.editingId);
  const setEditingId = useTodoStore((s) => s.setEditingId);

 
  const { data: todosData, isLoading, isError } = useGetTodosQuery(search);
  const todos = todosData?.data ?? [];

  const addTodo = useAddTodoMutation();
  const editTodo = useEditTodoMutation();
  const deleteTodo = useDeleteTodoMutation();

  
  const { register: registerAdd, handleSubmit: handleSubmitAdd, reset: resetAdd, formState: { errors: errorsAdd } } =
    useForm<AddFormData>({ resolver: zodResolver(addSchema) });


  const { register: registerEdit, handleSubmit: handleSubmitEdit, reset: resetEdit, formState: { errors: errorsEdit } } =
    useForm<EditFormData>({ resolver: zodResolver(todoSchema) });

  const onAddSubmit = async (data: AddFormData) => {
    await addTodo.mutateAsync(data);
    resetAdd();
  };

 
  function handleDelete(id: number) {
    deleteTodo.mutate(id);
  }

  
  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    resetEdit({ name: todo.name, description: todo.description ?? '' });
  };

  const onEditSubmit = async (data: EditFormData) => {
    const todo = todos.find((t) => t.id === editingId);
    if (!todo) return;

    await editTodo.mutateAsync({
      id: todo.id,
      ...data,
      userId: todo.userId ?? USER_ID,
      isCompleted: todo.isCompleted, 
      priority: todo.priority,
    });
    setEditingId(null);
  };

  if (isLoading) return <div className="p-5">Loading...</div>;
  if (isError) return <div className="p-5 text-red-500">Error</div>;

  return (
    <div className="max-w-[800px] mx-auto p-5">
      <h1 className="text-2xl font-bold mb-5">Todo</h1>

     
      <form onSubmit={handleSubmitAdd(onAddSubmit)} className="flex flex-wrap gap-2 mb-5">
        <div>
          <input placeholder="Название" {...registerAdd('name')} className="border p-2 rounded" />
        </div>
        <div>
          <input placeholder="Описание" {...registerAdd('description')} className="border p-2 rounded" />
        </div>
        <div>
          <input type="file" multiple accept="image/*" {...registerAdd('images')} className="border p-2 rounded" />
        </div>
        <button type="submit" disabled={addTodo.isPending} className="bg-blue-600 text-white px-4 py-2 rounded h-fit">
          {addTodo.isPending ? 'Добавление...' : 'Добавить'}
        </button>
      </form>

     
      {todos.map((todo) => (
        <div key={todo.id} className="border rounded p-3 mb-3">
          {editingId === todo.id ? (
           
            <form onSubmit={handleSubmitEdit(onEditSubmit)} className="flex flex-wrap gap-2">
              <div>
                <input {...registerEdit('name')} className="border p-2 rounded" />
                {errorsEdit.name && <p className="text-red-500 text-sm">{errorsEdit.name.message}</p>}
              </div>
              <div>
                <input {...registerEdit('description')} className="border p-2 rounded" />
                {errorsEdit.description && <p className="text-red-500 text-sm">{errorsEdit.description.message}</p>}
              </div>
              <button type="submit" disabled={editTodo.isPending} className="bg-green-600 text-white px-3 py-2 rounded h-fit">
                {editTodo.isPending ? 'Сохранение...' : 'Save'}
              </button>
              <button type="button" onClick={() => setEditingId(null)} className="bg-gray-400 text-white px-3 py-2 rounded h-fit">
                Cancel
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-3">
              {todo.images[0] && (
                <img src={todo.images[0].url} alt={todo.name} className="w-16 h-16 object-cover rounded" />
              )}
              <div className="flex-1">
                <h2 className={`font-semibold ${todo.isCompleted ? 'line-through text-gray-400' : ''}`}>{todo.name}</h2>
                <p className="text-sm text-gray-600">{todo.description}</p>
              </div>
              <button onClick={() => startEdit(todo)} className="bg-yellow-500 text-white px-3 py-1 rounded">
                Edit
              </button>
              <button
                onClick={() => handleDelete(todo.id)}
                disabled={deleteTodo.isPending}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
