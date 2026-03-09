import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetWorkspacesQuery, useCreateWorkspaceMutation, useJoinWorkspaceMutation } from '../api/apiSlice';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';
import { Plus, Hash, LogOut } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading } = useGetWorkspacesQuery();
  const [createWorkspace] = useCreateWorkspaceMutation();
  const [joinWorkspace] = useJoinWorkspaceMutation();

  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [wsName, setWsName] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await createWorkspace({ name: wsName }).unwrap();
      toast.success('Workspace created!');
      setShowCreate(false);
      navigate(`/workspace/${res.workspace._id}`);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to create workspace.');
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    try {
      const res = await joinWorkspace({ inviteCode }).unwrap();
      toast.success('Joined workspace!');
      setShowJoin(false);
      navigate(`/workspace/${res.workspace._id}`);
    } catch (err) {
      toast.error(err?.data?.message || 'Invalid invite code.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-indigo-600">Team Workspace</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Hi, {user?.name}</span>
          <button onClick={logout} className="text-gray-400 hover:text-gray-600">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Your Workspaces</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setShowJoin(true)}
              className="text-sm border border-indigo-600 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-50"
            >
              Join
            </button>
            <button
              onClick={() => setShowCreate(true)}
              className="text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 flex items-center gap-1"
            >
              <Plus size={14} /> New
            </button>
          </div>
        </div>

        {isLoading ? (
          <p className="text-gray-500 text-sm">Loading workspaces...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.workspaces?.map((ws) => (
              <button
                key={ws._id}
                onClick={() => navigate(`/workspace/${ws._id}`)}
                className="bg-white rounded-xl border p-5 text-left hover:shadow-md transition group"
              >
                <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center mb-3">
                  <Hash size={18} className="text-indigo-600" />
                </div>
                <p className="font-semibold text-gray-800 group-hover:text-indigo-600">{ws.name}</p>
                <p className="text-xs text-gray-400 mt-1">{ws.members?.length || 0} members</p>
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Create Modal */}
      {showCreate && (
        <Modal title="Create Workspace" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <input
              type="text"
              required
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
              placeholder="Workspace name"
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <button type="submit" className="w-full bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium">
              Create
            </button>
          </form>
        </Modal>
      )}

      {/* Join Modal */}
      {showJoin && (
        <Modal title="Join Workspace" onClose={() => setShowJoin(false)}>
          <form onSubmit={handleJoin} className="space-y-4">
            <input
              type="text"
              required
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Invite code"
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <button type="submit" className="w-full bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium">
              Join
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
