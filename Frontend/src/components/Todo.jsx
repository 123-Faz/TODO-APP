import { useEffect, useState } from 'react';
import { FaBookBookmark } from 'react-icons/fa6';
import axios from 'axios';

export default function TodoApp() {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/todos/');
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const addTask = async () => {
    if (inputValue.trim() === '') return;
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/todos/add/', {
        title: inputValue,
        completed: false,
      });
      setTasks([...tasks, response.data]);
      setInputValue('');
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const toggleCompleted = async (taskId) => {
    const taskToUpdate = tasks.find((task) => task.id === taskId);
    if (!taskToUpdate) return;

    try {
      const response = await axios.put(
        `http://127.0.0.1:8000/api/todos/${taskId}/update/`,
        {
          title: taskToUpdate.title, // ensure title is passed
          completed: !taskToUpdate.completed,
        }
      );

      const updatedTasks = tasks.map((task) =>
        task.id === taskId ? response.data : task
      );

      setTasks(updatedTasks);
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/api/todos/${taskId}/delete/`);
      setTasks(tasks.filter((task) => task.id !== taskId));
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#153677] to-[#4e085f] flex justify-center items-center px-4 py-6">
      <div className="w-full max-w-md bg-white p-6 sm:p-8 rounded-xl flex flex-col gap-6 shadow-lg">
        <div className="flex items-center gap-3 text-[#002765]">
          <h2 className="text-xl sm:text-2xl font-bold">To-do App</h2>
          <FaBookBookmark className="text-xl sm:text-2xl" />
        </div>

        <div className="flex items-center justify-between bg-[#edeef0] rounded-full px-4 py-2 gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add your tasks"
            className="flex-1 bg-transparent outline-none text-sm sm:text-base p-2"
          />
          <button
            onClick={addTask}
            className="bg-[#ff5945] text-white px-4 sm:px-6 py-2 sm:py-3 rounded-full text-sm sm:text-base hover:brightness-90 transition"
          >
            Add
          </button>
        </div>

        <ul className="list-none max-h-[300px] overflow-y-auto pr-2">
          {tasks.map((task) => (
            <li
              key={task.id}
              onClick={() => toggleCompleted(task.id)}
              className={`group relative flex items-center justify-between pl-10 pr-4 py-3 rounded-lg transition-all cursor-pointer select-none ${
                task.completed ? 'line-through text-gray-400 bg-gray-100' : 'bg-[#f1f3f5]'
              } hover:bg-[#e0e2e5]`}
            >
              <span
                className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded-full border-2 transition ${
                  task.completed ? 'bg-[#ff5945] border-[#ff5945]' : 'border-[#ff5945]'
                }`}
              ></span>
              <span className="flex-1 text-sm sm:text-base break-words">{task.title}</span>
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTask(task.id);
                }}
                className="ml-4 text-[#ff5945] font-bold text-lg hover:text-red-600 hover:scale-110 transition-transform"
              >
                ✕
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
