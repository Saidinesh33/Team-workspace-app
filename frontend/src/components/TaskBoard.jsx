import { useState } from 'react';
import { useCreateTaskMutation, useUpdateTaskMutation, useDeleteTaskMutation } from '../api/apiSlice';
import { useAuth } from '../hooks/useAuth';
import { Plus, Trash2, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const COLUMNS = ['todo', 'in-progress', 'review', 'done'];
const COLUMN_LABELS = { todo: 'To Do', 'in-progress': 'In Progress', review: 'Review', done: 'Done' };
const PRIORITY_COLORS = { low: 'bg-gray-600', medium: 'bg-yellow-600', high: 'bg-orange-600', urgent: 'bg-red-600' };

export default function TaskBoard({ tasks, channelId, workspaceId }) {
  const { user } = useAuth();
  const [createTask] = useCreateTaskMutation();
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();
  const [newTask, setNewTask] = useState({ title: '', priority: 'medium' });
  const [showForm, setShowForm] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createTask({ channelId, workspaceId, ...newTask }).unwrap();
      setNewTask({ title: '', priority: 'medium' });
      setShowForm(false);
      toast.success('Task created!');
    } catch {
      toast.error('Failed to create task.');
    }
  };

  const handleStatusChange = async (taskId, status) => {
    await updateTask({ taskId, status });
  };

  return (
    <div className="h-full overflow-auto bg-gray-900 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">Task Board</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1 text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700"
        >
          <Plus size={14} /> New Task
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-gray-800 rounded-xl p-4 mb-4 space-y-3">
          <input
            type="text"
            required
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            placeholder="Task title"
            className="w-full bg-gray-700 text-white text-sm rounded-lg px-3 py-2"
          />
          <select
            value={newTask.priority}
            onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
            className="bg-gray-700 text-white text-sm rounded-lg px-3 py-2"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <div className="flex gap-2">
            <button type="submit" className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg">
              Create
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-sm text-gray-400 hover:text-white px-3 py-1.5"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-4 gap-4 min-w-max">
        {COLUMNS.map((col) => (
          <div key={col} className="w-60">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {COLUMN_LABELS[col]}
              </h4>
              <span className="bg-gray-700 text-gray-400 text-xs rounded-full px-2 py-0.5">
                {tasks.filter((t) => t.status === col).length}
              </span>
            </div>
            <div className="space-y-2">
              {tasks
                .filter((t) => t.status === col)
                .map((task) => (
                  <div key={task._id} className="bg-gray-800 rounded-xl p-3 group">
                    <div className="flex items-start justify-between">
                      <p className="text-sm text-white font-medium leading-snug flex-1 pr-2">
                        {task.title}
                      </p>
                      <button
                        onClick={() => deleteTask(task._id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`text-xs text-white px-1.5 py-0.5 rounded ${PRIORITY_COLORS[task.priority]}`}
                      >
                        {task.priority}
                      </span>
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        className="ml-auto bg-gray-700 text-gray-300 text-xs rounded px-1.5 py-0.5"
                      >
                        {COLUMNS.map((s) => (
                          <option key={s} value={s}>{COLUMN_LABELS[s]}</option>
                        ))}
                      </select>
                    </div>
                    {task.assignee && (
                      <div className="flex items-center gap-1 mt-2">
                        <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs">
                          {task.assignee.name?.[0]}
                        </div>
                        <span className="text-xs text-gray-400">{task.assignee.name}</span>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
