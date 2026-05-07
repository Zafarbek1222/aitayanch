import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Search, User, X, MoreVertical } from 'lucide-react';
import { chatAPI, userAPI } from '../../api/endpoints.js';
import LoadingSpinner from '../../components/LoadingSpinner.jsx';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import useAuthStore from '../../store/authStore.js';

const AdminChat = () => {
  const { user: currentUser } = useAuthStore();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const { data } = await chatAPI.getConversations({ page: 1, limit: 50 });
      setConversations(data.data || []);
    } catch {} finally { setLoading(false); }
  };

  const fetchMessages = async (otherUserId) => {
    setMessagesLoading(true);
    try {
      const { data } = await chatAPI.getMessages(otherUserId, { page: 1, limit: 100 });
      setMessages(data.data || []);
      scrollToBottom();
    } catch {} finally { setMessagesLoading(false); }
  };

  const fetchUnreadCount = async () => {
    try {
      const { data } = await chatAPI.getUnreadCount();
      setUnreadCount(data.data?.unreadCount || 0);
    } catch {}
  };

  useEffect(() => { fetchConversations(); fetchUnreadCount(); }, []);

  useEffect(() => {
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedUser) {
      fetchMessages(selectedUser.user.id);
      const interval = setInterval(() => fetchMessages(selectedUser.user.id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedUser) return;
    setSending(true);
    try {
      await chatAPI.sendMessage({
        receiverId: selectedUser.user.id,
        message: messageInput.trim(),
      });
      setMessageInput('');
      await fetchMessages(selectedUser.user.id);
      await fetchConversations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xabar yuborilmadi');
    } finally { setSending(false); }
  };

  const handleSelectUser = (conv) => {
    setSelectedUser(conv);
  };

  const filteredConversations = conversations.filter(conv =>
    conv.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.user.phone?.includes(searchQuery)
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Suhbatlar</h1>
          <p className="text-gray-500 mt-1">Ariza beruvchilar bilan muloqot</p>
        </div>
        {unreadCount > 0 && (
          <div className="bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-medium">
            {unreadCount} o'qilmagan xabar
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* Conversations list */}
        <div className="card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Qidirish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field !pl-9 !py-2 !text-sm"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">Suhbatlar topilmadi</div>
            ) : (
              filteredConversations.map((conv) => (
                <div
                  key={conv.user.id}
                  onClick={() => handleSelectUser(conv)}
                  className={`p-4 border-b border-gray-50 cursor-pointer transition-colors ${
                    selectedUser?.user.id === conv.user.id ? 'bg-indigo-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                      <User size={18} className="text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900 truncate">{conv.user.name}</p>
                        <span className="text-xs text-gray-400">
                          {format(new Date(conv.lastMessage.createdAt), 'HH:mm')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 truncate">{conv.lastMessage.message}</p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <div className="w-5 h-5 bg-indigo-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                        {conv.unreadCount}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat area */}
        <div className="card lg:col-span-2 flex flex-col overflow-hidden">
          {!selectedUser ? (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <MessageSquare size={48} className="mx-auto mb-3 text-gray-300" />
                <p>Suhbatni tanlang</p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <User size={18} className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{selectedUser.user.name}</p>
                    <p className="text-xs text-gray-500">{selectedUser.user.phone}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedUser(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <X size={18} className="text-gray-500" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messagesLoading ? (
                  <LoadingSpinner />
                ) : messages.length === 0 ? (
                  <div className="text-center text-gray-500 text-sm py-8">Hali xabarlar yo'q</div>
                ) : (
                  messages.map((msg) => {
                    const isOwn = msg.senderId === currentUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                            isOwn
                              ? 'bg-indigo-600 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{msg.message}</p>
                          <p className={`text-xs mt-1 ${isOwn ? 'text-indigo-200' : 'text-gray-400'}`}>
                            {format(new Date(msg.createdAt), 'HH:mm')}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message input */}
              <div className="p-4 border-t border-gray-100">
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Xabar yozing..."
                    className="input-field flex-1"
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    disabled={sending || !messageInput.trim()}
                    className="btn-primary !p-3 disabled:opacity-50"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminChat;
