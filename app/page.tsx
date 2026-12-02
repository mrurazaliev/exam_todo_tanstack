'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  useGetTodosQuery,
  useAddTodoMutation,
  useEditTodoMutation,
  useDeleteTodoMutation,
  USER_ID,
  type Todo,
} from '@/api/todoApi';
import { useTodoStore } from '@/store/useTodoStore';

const todoSchema = z.object({
  name: z.string().min(3, 'Минимум 3 символа').max(100, 'Максимум 100 символов'),
  description: z.string().min(1, 'Описание обязательно').max(1000, 'Максимум 1000 символов'),
});

const addSchema = todoSchema.extend({
  images: z.custom<FileList>((files) => (files as FileList)?.length > 0, 'Добавьте хотя бы одно фото'),
});

type AddFormData = z.infer<typeof addSchema>;
type EditFormData = z.infer<typeof todoSchema>;

export default function Home() {
  // Zustand
  const page = useTodoStore((s) => s.page);
  const search = useTodoStore((s) => s.search);
  const editingId = useTodoStore((s) => s.editingId);
  const setPage = useTodoStore((s) => s.setPage);
  const setSearch = useTodoStore((s) => s.setSearch);
  const setEditingId = useTodoStore((s) => s.setEditingId);

  // TanStack
  const { data: todosData, isLoading, isError, isFetching } = useGetTodosQuery(page, search);
  const todos = todosData?.data ?? [];
  const totalPages = todosData?.totalPages ?? 1;

  const addTodo = useAddTodoMutation();
  const editTodo = useEditTodoMutation();
  const deleteTodo = useDeleteTodoMutation();

  // RHF
  const { register: registerAdd, handleSubmit: handleSubmitAdd, reset: resetAdd, formState: { errors: errorsAdd } } =
    useForm<AddFormData>({ resolver: zodResolver(addSchema) });

  const { register: registerEdit, handleSubmit: handleSubmitEdit, reset: resetEdit, formState: { errors: errorsEdit } } =
    useForm<EditFormData>({ resolver: zodResolver(todoSchema) });

  // if you delete the last todo on the last page → go back one page
  useEffect(() => {
    if (todosData && page > todosData.totalPages && todosData.totalPages > 0) {
      setPage(todosData.totalPages);
    }
  }, [todosData, page, setPage]);

  const onAddSubmit = async (data: AddFormData) => {
    await addTodo.mutateAsync(data);
    resetAdd();
  };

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
      isCompleted: todo.isCompleted,   // PUT resets fields you don't send
      priority: todo.priority,
    });
    setEditingId(null);
  };

  if (isLoading) return <div className="p-5">Загрузка...</div>;
  if (isError) return <div className="p-5 text-red-500">Ошибка при загрузке данных</div>;

  return (
    <div className="max-w-[800px] mx-auto p-5">
      <h1 className="text-2xl font-bold mb-5">Todo</h1>

      {/* Add form */}
      <form onSubmit={handleSubmitAdd(onAddSubmit)} className="flex flex-wrap gap-2 mb-5">
        <div>
          <input placeholder="Название" {...registerAdd('name')} className="border p-2 rounded" />
          {errorsAdd.name && <p className="text-red-500 text-sm">{errorsAdd.name.message}</p>}
        </div>
        <div>
          <input placeholder="Описание" {...registerAdd('description')} className="border p-2 rounded" />
          {errorsAdd.description && <p className="text-red-500 text-sm">{errorsAdd.description.message}</p>}
        </div>
        <div>
          <input type="file" multiple accept="image/*" {...registerAdd('images')} className="border p-2 rounded" />
          {errorsAdd.images && <p className="text-red-500 text-sm">{errorsAdd.images.message}</p>}
        </div>
        <button type="submit" disabled={addTodo.isPending} className="bg-blue-600 text-white px-4 py-2 rounded h-fit">
          {addTodo.isPending ? 'Добавление...' : 'Добавить'}
        </button>
      </form>

      {/* Search */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Поиск..."
        className="border p-2 rounded w-full mb-5"
      />

      {isFetching && <p className="text-sm text-gray-500 mb-2">Обновление...</p>}

      {/* List */}
      {todos.length === 0 && <p>Ничего не найдено</p>}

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
                {editTodo.isPending ? 'Сохранение...' : 'Сохранить'}
              </button>
              <button type="button" onClick={() => setEditingId(null)} className="bg-gray-400 text-white px-3 py-2 rounded h-fit">
                Отмена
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
                Изменить
              </button>
              <button
                onClick={() => deleteTodo.mutate(todo.id)}
                disabled={deleteTodo.isPending}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Удалить
              </button>
            </div>
          )}
        </div>
      ))}

      {/* Pagination */}
      <div className="flex gap-2 justify-center mt-5">
        <button onClick={() => setPage(page - 1)} disabled={page === 1} className="border px-3 py-1 rounded disabled:opacity-40">
          ←
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => setPage(p)}
            className={`border px-3 py-1 rounded ${p === page ? 'bg-blue-600 text-white' : ''}`}
          >
            {p}
          </button>
        ))}
        <button onClick={() => setPage(page + 1)} disabled={page >= totalPages} className="border px-3 py-1 rounded disabled:opacity-40">
          →
        </button>
      </div>
    </div>
  );
}