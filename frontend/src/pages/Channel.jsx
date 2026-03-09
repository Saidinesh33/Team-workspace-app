import { useState, useEffect, useRef } from 'react';
import { useGetMessagesQuery, useGetTasksQuery } from '../api/apiSlice';
import ChatWindow from '../components/ChatWindow';
import TaskBoard from '../components/TaskBoard';
import { useSocket } from '../hooks/useSocket';
import { MessageSquare, CheckSquare } from 'lucide-react';

export default function Channel({ channel, workspaceId }) {
  const [tab, setTab] = useState('chat');
  const socket = useSocket();

  const { data: messagesData, refetch: refetchMessages } = useGetMessagesQuery({
    channelId: channel._id,
  });
  const { data: tasksData, refetch: refetchTasks } = useGetTasksQuery({
    channelId: channel._id,
  });

  useEffect(() => {
    if (!socket) return;

    socket.emit('join:channel', channel._id);

    socket.on('message:new', () => refetchMessages());
    socket.on('message:edited', () => refetchMessages());
    socket.on('message:deleted', () => refetchMessages());
    socket.on('task:new', () => refetchTasks());
    socket.on('task:updated', () => refetchTasks());
    socket.on('task:deleted', () => refetchTasks());

    return () => {
      socket.off('message:new');
      socket.off('message:edited');
      socket.off('message:deleted');
      socket.off('task:new');
      socket.off('task:updated');
      socket.off('task:deleted');
    };
  }, [socket, channel._id]);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Tabs */}
      <div className="bg-gray-800 border-b border-gray-700 flex">
        <TabButton
          active={tab === 'chat'}
          onClick={() => setTab('chat')}
          icon={<MessageSquare size={14} />}
          label="Chat"
        />
        <TabButton
          active={tab === 'tasks'}
          onClick={() => setTab('tasks')}
          icon={<CheckSquare size={14} />}
          label="Tasks"
        />
      </div>

      <div className="flex-1 min-h-0">
        {tab === 'chat' ? (
          <ChatWindow
            messages={messagesData?.messages || []}
            channelId={channel._id}
            workspaceId={workspaceId}
          />
        ) : (
          <TaskBoard
            tasks={tasksData?.tasks || []}
            channelId={channel._id}
            workspaceId={workspaceId}
          />
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
        active
          ? 'border-indigo-500 text-indigo-400'
          : 'border-transparent text-gray-400 hover:text-gray-200'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
