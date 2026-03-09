import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useGetWorkspaceQuery, useGetChannelsQuery } from '../api/apiSlice';
import { useWorkspaceStore } from '../store/workspaceStore';
import { useSocket } from '../hooks/useSocket';
import Channel from './Channel';
import { Hash, Plus, Menu } from 'lucide-react';
import { useCreateChannelMutation } from '../api/apiSlice';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function Workspace() {
  const { workspaceId } = useParams();
  const socket = useSocket();
  const { activeChannel, setActiveChannel, setActiveWorkspace, sidebarOpen, toggleSidebar } =
    useWorkspaceStore();

  const { data: wsData } = useGetWorkspaceQuery(workspaceId);
  const { data: channelsData } = useGetChannelsQuery(workspaceId);
  const [createChannel] = useCreateChannelMutation();
  const [newChannelName, setNewChannelName] = useState('');
  const [showNewChannel, setShowNewChannel] = useState(false);

  useEffect(() => {
    if (wsData?.workspace) setActiveWorkspace(wsData.workspace);
    if (socket) socket.emit('join:workspace', workspaceId);
  }, [wsData, socket, workspaceId]);

  useEffect(() => {
    if (channelsData?.channels?.length && !activeChannel) {
      setActiveChannel(channelsData.channels[0]);
    }
  }, [channelsData]);

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    try {
      await createChannel({ workspaceId, name: newChannelName }).unwrap();
      setNewChannelName('');
      setShowNewChannel(false);
      toast.success('Channel created!');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to create channel.');
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      {sidebarOpen && (
        <aside className="w-60 bg-gray-800 flex flex-col flex-shrink-0">
          <div className="px-4 py-4 border-b border-gray-700">
            <h2 className="font-bold text-white truncate">{wsData?.workspace?.name}</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {wsData?.workspace?.members?.length} members
            </p>
          </div>

          <div className="flex-1 overflow-y-auto py-4">
            <div className="px-4 mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Channels
              </span>
              <button
                onClick={() => setShowNewChannel(!showNewChannel)}
                className="text-gray-400 hover:text-white"
              >
                <Plus size={14} />
              </button>
            </div>

            {showNewChannel && (
              <form onSubmit={handleCreateChannel} className="px-4 mb-3">
                <input
                  type="text"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="channel-name"
                  autoFocus
                  className="w-full bg-gray-700 text-white text-sm rounded px-2 py-1 focus:outline-none"
                />
              </form>
            )}

            {channelsData?.channels?.map((ch) => (
              <button
                key={ch._id}
                onClick={() => {
                  setActiveChannel(ch);
                  if (socket) socket.emit('join:channel', ch._id);
                }}
                className={`w-full text-left px-4 py-1.5 flex items-center gap-2 text-sm rounded mx-1 ${
                  activeChannel?._id === ch._id
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                <Hash size={14} />
                {ch.name}
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center gap-3">
          <button onClick={toggleSidebar} className="text-gray-400 hover:text-white">
            <Menu size={18} />
          </button>
          {activeChannel && (
            <>
              <Hash size={16} className="text-gray-400" />
              <span className="font-semibold text-white">{activeChannel.name}</span>
              {activeChannel.description && (
                <span className="text-gray-400 text-sm border-l border-gray-600 pl-3 ml-1">
                  {activeChannel.description}
                </span>
              )}
            </>
          )}
        </header>

        {activeChannel ? (
          <Channel channel={activeChannel} workspaceId={workspaceId} />
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a channel to start chatting
          </div>
        )}
      </div>
    </div>
  );
}
