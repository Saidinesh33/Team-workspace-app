import { useState, useEffect, useRef } from 'react';
import { useSendMessageMutation, useDeleteMessageMutation } from '../api/apiSlice';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import FileUploader from './FileUploader';
import { Send, Paperclip, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';

export default function ChatWindow({ messages, channelId, workspaceId }) {
  const { user } = useAuth();
  const socket = useSocket();
  const [sendMessage] = useSendMessageMutation();
  const [deleteMessage] = useDeleteMessageMutation();
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const [typing, setTyping] = useState([]);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket) return;
    socket.on('typing:start', ({ userId, userName }) => {
      if (userId !== user._id) {
        setTyping((prev) => [...new Set([...prev, userName])]);
      }
    });
    socket.on('typing:stop', ({ userId }) => {
      setTyping((prev) => prev.filter((_, i) => i !== 0));
    });
    return () => {
      socket.off('typing:start');
      socket.off('typing:stop');
    };
  }, [socket]);

  const handleTyping = () => {
    if (!socket) return;
    socket.emit('typing:start', { channelId, userName: user.name });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing:stop', { channelId });
    }, 2000);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!content.trim() && !file) return;

    const formData = new FormData();
    formData.append('content', content);
    formData.append('workspaceId', workspaceId);
    if (file) formData.append('file', file);

    try {
      await sendMessage({
        channelId,
        formData,
        headers: { 'idempotency-key': uuidv4() },
      }).unwrap();
      setContent('');
      setFile(null);
    } catch (err) {
      toast.error('Failed to send message.');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg) => (
          <div key={msg._id} className="flex items-start gap-3 group">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {msg.sender?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-semibold text-white">{msg.sender?.name}</span>
                <span className="text-xs text-gray-500">
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                {msg.edited && <span className="text-xs text-gray-500">(edited)</span>}
              </div>
              {msg.type === 'file' ? (
                <a
                  href={msg.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-400 text-sm hover:underline flex items-center gap-1 mt-1"
                >
                  <Paperclip size={12} /> {msg.fileName}
                </a>
              ) : (
                <p className="text-gray-200 text-sm mt-0.5 break-words">{msg.content}</p>
              )}
            </div>
            {msg.sender?._id === user?._id && (
              <button
                onClick={() => deleteMessage(msg._id)}
                className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-opacity"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
        {typing.length > 0 && (
          <p className="text-xs text-gray-500 italic">{typing.join(', ')} is typing...</p>
        )}
        <div ref={bottomRef} />
      </div>

      {/* File preview */}
      {file && (
        <div className="px-4 py-2 bg-gray-800 flex items-center gap-2 text-sm text-gray-300">
          <Paperclip size={14} />
          <span>{file.name}</span>
          <button onClick={() => setFile(null)} className="text-gray-500 hover:text-red-400 ml-auto">
            ✕
          </button>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="px-4 py-3 bg-gray-800 border-t border-gray-700 flex items-center gap-2"
      >
        <FileUploader onFile={setFile} />
        <input
          type="text"
          value={content}
          onChange={(e) => { setContent(e.target.value); handleTyping(); }}
          placeholder={`Message #channel`}
          className="flex-1 bg-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={!content.trim() && !file}
          className="bg-indigo-600 text-white rounded-lg px-3 py-2 hover:bg-indigo-700 disabled:opacity-40"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
