import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PremiumButton from '../../components/common/PremiumButton';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { useSocket } from '../../context/SocketContext';
import {
  MessageSquare, Send, MapPin,
  CheckCheck, Phone, Edit2,
  Trash2, ArrowLeft, Copy,
  Loader2, Search, X,
} from 'lucide-react';
import API from '../../services/api';
import LocationMessage from '../../components/chat/LocationMessage';

const CustomerMessages = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { socket, isUserOnline } = useSocket();
  const { fetchNotifications, showToast } = useNotification();
  const [searchParams] = useSearchParams();
  const queryWorkerId = searchParams.get('worker');

  // UI State
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const [searchTerm, setSearchQuery] = useState('');

  // Responsive Toggle
  const [view, setView] = useState('list'); // 'list' or 'chat'

  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
    if (socket && user) {
      socket.emit('clear_all_chat_notifications', { userId: user._id });
    }
    fetchNotifications();
  }, [socket, user?._id]);

  useEffect(() => {
    if (queryWorkerId && !loading) {
      initiateConversation(queryWorkerId);
    }
  }, [queryWorkerId, loading]);

  useEffect(() => {
    if (socket) {
      const handleNewMessage = (newMessage) => {
        if (selectedConversation && String(newMessage.conversation) === String(selectedConversation._id)) {
          setMessages((prev) => {
            if (prev.some((m) => String(m._id) === String(newMessage._id))) return prev;
            return [...prev, newMessage];
          });
          scrollToBottom();
          socket.emit('mark_read', { conversationId: selectedConversation._id, userId: user._id });
        }
        fetchConversations();
      };

      const handleUserTyping = ({ conversationId }) => {
        if (selectedConversation && String(conversationId) === String(selectedConversation._id)) {
          setIsTyping(true);
        }
      };

      const handleUserStopTyping = ({ conversationId }) => {
        if (selectedConversation && String(conversationId) === String(selectedConversation._id)) {
          setIsTyping(false);
        }
      };

      const handleMessageEdited = (editedMsg) => {
        setMessages((prev) => prev.map((m) => (m._id === editedMsg._id ? editedMsg : m)));
      };

      const handleMessageDeleted = (deletedId) => {
        setMessages((prev) => prev.filter((m) => m._id !== deletedId));
        fetchConversations();
      };

      socket.on('new_message', handleNewMessage);
      socket.on('user_typing', handleUserTyping);
      socket.on('user_stop_typing', handleUserStopTyping);
      socket.on('message_edited', handleMessageEdited);
      socket.on('message_deleted', handleMessageDeleted);

      return () => {
        socket.off('new_message', handleNewMessage);
        socket.off('user_typing', handleUserTyping);
        socket.off('user_stop_typing', handleUserStopTyping);
        socket.off('message_edited', handleMessageEdited);
        socket.off('message_deleted', handleMessageDeleted);
      };
    }
  }, [socket, selectedConversation?._id]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation._id);
      setView('chat');
      if (socket) {
        socket.emit('join_conversation', selectedConversation._id);
        socket.emit('mark_read', { conversationId: selectedConversation._id, userId: user._id });
      }
    }
  }, [selectedConversation?._id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const fetchConversations = async () => {
    try {
      const res = await API.get('/chat/conversations');
      if (res.success) {
        setConversations(res.data || []);
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  const initiateConversation = async (workerId) => {
    try {
      const res = await API.post('/chat/conversations', {
        recipientId: workerId,
        recipientModel: 'Worker',
      });
      if (res.success && res.data) {
        setSelectedConversation(res.data);
        setView('chat');
        fetchConversations();
      }
    } catch (err) {
      console.error('Error starting conversation:', err);
    }
  };

  const fetchMessages = async (convId) => {
    try {
      const res = await API.get(`/chat/conversations/${convId}/messages`);
      if (res.success) {
        setMessages(res.data || []);
        fetchNotifications();
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!messageText.trim() || !selectedConversation || sending) return;

    if (editingMessage) {
      handleSaveEdit();
      return;
    }

    const text = messageText.trim();
    setMessageText('');
    setSending(true);

    try {
      const res = await API.post('/chat/messages', {
        conversationId: selectedConversation._id,
        content: text,
        type: 'text',
      });
      if (res.success) scrollToBottom();
    } catch (err) {
      showToast('Error', 'Failed to send message', 'error');
      setMessageText(text);
    } finally {
      setSending(false);
    }
  };

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      showToast('Error', 'Your browser does not support geolocation.', 'error');
      return;
    }

    setLocationLoading(true);

    const geoOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    };

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        try {
          const res = await API.post('/chat/messages', {
            conversationId: selectedConversation._id,
            content: `📍 Shared a location`,
            type: 'location',
            location: { lat, lng },
          });
          if (res.success) {
            showToast('Success', 'Location shared successfully', 'success');
            scrollToBottom();
          }
        } catch (err) {
          showToast('Error', 'Unable to send location. Please check your connection.', 'error');
        } finally {
          setLocationLoading(false);
        }
      },
      () => {
        setLocationLoading(false);
        showToast('Error', 'Unable to get your current location. Please try again.', 'error');
      },
      geoOptions
    );
  };

  const handleCopyMessage = (content) => {
    navigator.clipboard.writeText(content);
    showToast('Copied', 'Message copied to clipboard', 'info');
  };

  const handleSaveEdit = async () => {
    if (!messageText.trim() || !editingMessage) return;
    const msgId = editingMessage._id;
    setSending(true);
    try {
      await API.put(`/chat/messages/${msgId}`, { content: messageText.trim() });
      setEditingMessage(null);
      setMessageText('');
      showToast('Success', 'Message updated', 'success');
    } catch (err) {
      showToast('Error', 'Edit failed', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (msgId) => {
    if (!window.confirm('Delete message?')) return;
    try {
      await API.delete(`/chat/messages/${msgId}`);
      showToast('Deleted', 'Message removed', 'info');
    } catch (err) {
      showToast('Error', 'Delete failed', 'error');
    }
  };

  const handleDeleteConversation = async (e, convId) => {
    e.stopPropagation();
    if (!window.confirm('Remove this conversation from your list?')) return;
    try {
      await API.delete(`/chat/conversations/${convId}`);
      showToast('Deleted', 'Chat removed from your inbox', 'info');
      setConversations((prev) => prev.filter((c) => c._id !== convId));
      if (selectedConversation?._id === convId) {
        setSelectedConversation(null);
        setView('list');
      }
    } catch (err) {
      showToast('Error', 'Failed to remove chat', 'error');
    }
  };

  const handleCallAction = (phoneNumber) => {
    if (!phoneNumber) {
      showToast('Error', 'Phone number not available', 'error');
      return;
    }

    const cleanNumber = phoneNumber.replace(/\s+/g, '');
    const link = document.createElement('a');
    link.href = `tel:${cleanNumber}`;
    link.click();

    navigator.clipboard.writeText(cleanNumber);
    showToast('Dialing...', `Number ${phoneNumber} copied to clipboard as backup.`, 'success');
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getRecipient = (conv) => {
    if (!conv || !conv.participants) return {};
    const recipient = conv.participants.find(
      (p) => String(p.user?._id || p.user) !== String(user?._id || user)
    );
    return recipient?.user || {};
  };

  const formatMessageDate = (date) => {
    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const renderDateSeparator = (currentMsg, prevMsg) => {
    const currentDate = new Date(currentMsg.createdAt).toDateString();
    const prevDate = prevMsg ? new Date(prevMsg.createdAt).toDateString() : null;

    if (currentDate !== prevDate) {
      return (
        <div className="flex justify-center my-4">
          <span className="bg-white/65 text-accent-main text-xs font-semibold px-3.5 py-1 rounded-full border border-white/80 shadow-xs">
            {formatMessageDate(currentMsg.createdAt)}
          </span>
        </div>
      );
    }
    return null;
  };

  const filteredConversations = conversations.filter((c) =>
    getRecipient(c).name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout title="Inbox" subtitle="Secure communication with professionals">
      <div className="wl-glass overflow-hidden flex h-[calc(100dvh-13.5rem)] tablet:h-[calc(100dvh-14.5rem)] desktop:h-[calc(100dvh-11.5rem)] min-h-[460px] max-h-[760px]">
        {/* ── Sidebar: Thread List ── */}
        <div
          className={`${
            view === 'chat' ? 'hidden md:flex' : 'flex'
          } w-full md:w-[330px] flex-col border-r border-white/60 bg-white/25`}
        >
          <div className="p-4 sm:p-5 border-b border-white/60 bg-white/30">
            <h3 className="font-bold text-base text-text-primary mb-3 flex items-center gap-2">
              Messages{' '}
              <span className="text-xs bg-accent-main text-white px-2.5 py-0.5 rounded-full">
                {conversations.length}
              </span>
            </h3>
            <div className="relative">
              <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search chats..."
                value={searchTerm}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] py-2 pl-10 pr-4 text-sm font-medium"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
            {loading ? (
              <LoadingSpinner message="Loading chats..." />
            ) : filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => {
                const recipient = getRecipient(conv);
                const isSelected = selectedConversation?._id === conv._id;
                const online = isUserOnline(recipient._id);
                return (
                  <div
                    key={conv._id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`p-3 rounded-[20px] flex items-center gap-3 transition-colors cursor-pointer group relative min-h-[64px] ${
                      isSelected
                        ? 'bg-accent-main text-white shadow-orange'
                        : 'hover:bg-white/60 border border-transparent hover:border-white/80'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={getImageUrl(recipient.avatar, DEFAULT_AVATAR(recipient.name || 'User'))}
                        onError={(e) => handleImageError(e, DEFAULT_AVATAR(recipient.name || 'User'))}
                        alt={recipient.name}
                        className={`w-11 h-11 rounded-full object-cover border-2 shadow-xs ${
                          isSelected ? 'border-white' : 'border-white/80'
                        }`}
                      />
                      {online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#147A4B] rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-0.5 gap-2">
                        <h4 className="text-sm font-bold truncate">{recipient.name}</h4>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className={`text-[11px] font-medium ${isSelected ? 'text-white/85' : 'text-text-muted'}`}>
                            {conv.lastMessageAt
                              ? new Date(conv.lastMessageAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : ''}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteConversation(e, conv._id)}
                            aria-label="Delete conversation"
                            className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full transition-opacity opacity-100 md:opacity-0 md:group-hover:opacity-100 cursor-pointer ${
                              isSelected ? 'hover:bg-white/20 text-white' : 'hover:bg-red-50 text-[#B42318]'
                            }`}
                            title="Delete Chat"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className={`text-xs truncate font-medium ${isSelected ? 'text-white/90' : 'text-text-secondary'}`}>
                        {conv.lastMessage || 'Start conversation...'}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-16 px-4">
                <MessageSquare className="w-10 h-10 text-text-muted mx-auto mb-3 opacity-70" />
                <p className="text-xs font-semibold text-text-muted">No conversations found</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Chat Window ── */}
        <div className={`${view === 'list' ? 'hidden md:flex' : 'flex'} flex-1 flex-col bg-white/15 relative`}>
          {selectedConversation ? (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 p-3.5 sm:p-4 border-b border-white/60 bg-white/40 z-10 shrink-0">
                <button
                  type="button"
                  onClick={() => setView('list')}
                  aria-label="Back to conversations"
                  className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center -ml-1 rounded-full hover:bg-white/60 text-text-primary cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                {(() => {
                  const recipient = getRecipient(selectedConversation);
                  const online = isUserOnline(recipient._id);
                  return (
                    <>
                      <div
                        className="relative cursor-pointer shrink-0"
                        onClick={() => navigate(`/workers/${recipient._id}`)}
                      >
                        <img
                          src={getImageUrl(recipient.avatar, DEFAULT_AVATAR(recipient.name))}
                          alt={recipient.name}
                          onError={(e) => handleImageError(e, DEFAULT_AVATAR(recipient.name))}
                          className="w-10 h-10 rounded-full object-cover shadow-xs border-2 border-white"
                        />
                        {online && (
                          <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#147A4B] rounded-full border-2 border-white" />
                        )}
                      </div>
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => navigate(`/workers/${recipient._id}`)}
                      >
                        <h4 className="font-bold text-sm sm:text-base text-text-primary truncate">
                          {recipient.name}
                        </h4>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              online ? 'bg-[#147A4B]' : 'bg-text-muted/60'
                            }`}
                          />
                          <p
                            className={`text-xs font-semibold ${
                              online ? 'text-[#147A4B]' : 'text-text-muted'
                            }`}
                          >
                            {online ? 'Online' : 'Offline'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {recipient.phone && (
                          <button
                            type="button"
                            onClick={() => handleCallAction(recipient.phone)}
                            aria-label="Call professional"
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/65 text-accent-main hover:bg-accent-main hover:text-white transition-colors border border-white/85 shadow-xs cursor-pointer"
                            title="Call Professional"
                          >
                            <Phone className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2 custom-scrollbar">
                {messages.length > 0 ? (
                  messages.map((msg, index) => {
                    const isOwn = String(msg.sender?._id || msg.sender) === String(user?._id || user);
                    const prevMsg = messages[index - 1];
                    return (
                      <React.Fragment key={msg._id}>
                        {renderDateSeparator(msg, prevMsg)}
                        <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1.5 group`}>
                          <div className={`relative max-w-[85%] sm:max-w-[75%] flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                            {/* Actions Overlay */}
                            <div
                              className={`mb-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-1 bg-white/85 rounded-full shadow-xs border border-white p-1 z-20`}
                            >
                              <button
                                type="button"
                                onClick={() => handleCopyMessage(msg.content)}
                                aria-label="Copy message"
                                className="min-w-[32px] min-h-[32px] flex items-center justify-center hover:bg-white rounded-full text-text-secondary hover:text-text-primary cursor-pointer"
                                title="Copy"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              {isOwn && msg.type === 'text' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingMessage(msg);
                                      setMessageText(msg.content);
                                    }}
                                    aria-label="Edit message"
                                    className="min-w-[32px] min-h-[32px] flex items-center justify-center hover:bg-white rounded-full text-text-secondary hover:text-accent-main cursor-pointer"
                                    title="Edit"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMessage(msg._id)}
                                    aria-label="Delete message"
                                    className="min-w-[32px] min-h-[32px] flex items-center justify-center hover:bg-red-50 rounded-full text-[#B42318] cursor-pointer"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>

                            {/* Message Bubble */}
                            <div
                              className={`rounded-[22px] px-4 py-3 text-sm shadow-xs ${
                                isOwn
                                  ? 'bg-accent-main text-white rounded-tr-sm shadow-orange'
                                  : 'bg-white/75 text-text-primary rounded-tl-sm border border-white/85'
                              }`}
                            >
                              {msg.type === 'location' ? (
                                <LocationMessage location={msg.location} isOwn={isOwn} />
                              ) : (
                                <p className="leading-relaxed whitespace-pre-wrap font-medium">{msg.content}</p>
                              )}

                              <div className={`flex items-center gap-1.5 mt-1.5 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                <span className={`text-[11px] font-medium ${isOwn ? 'text-white/85' : 'text-text-muted'}`}>
                                  {new Date(msg.createdAt).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                                {isOwn && (
                                  <CheckCheck className={`w-3.5 h-3.5 ${msg.isRead ? 'text-white' : 'text-white/55'}`} />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-3">
                    <div className="w-16 h-16 bg-white/60 rounded-2xl flex items-center justify-center border border-white/80">
                      <MessageSquare className="w-8 h-8 text-accent-main" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-base text-text-primary">Send a Message</h4>
                      <p className="text-xs font-medium text-text-secondary max-w-[260px] leading-relaxed">
                        Discuss work requirements and quotes with the professional directly.
                      </p>
                    </div>
                  </div>
                )}
                {isTyping && (
                  <div className="flex justify-start mb-3">
                    <div className="bg-white/70 border border-white/85 rounded-full px-4 py-1.5 text-xs text-accent-main font-semibold italic">
                      Professional is typing...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-3 sm:p-4 border-t border-white/60 bg-white/40 shrink-0">
                <form onSubmit={handleSendMessage} className="max-w-5xl mx-auto">
                  {editingMessage && (
                    <div className="flex items-center justify-between bg-white/75 px-4 py-2 rounded-full border border-white/85 mb-2">
                      <span className="text-xs font-semibold text-accent-main flex items-center gap-2">
                        <Edit2 className="w-3.5 h-3.5" /> Editing Message
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMessage(null);
                          setMessageText('');
                        }}
                        aria-label="Cancel editing"
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-text-secondary hover:text-[#B42318] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-end gap-2 bg-white/70 p-1.5 rounded-[24px] border border-white/85 shadow-xs">
                    <button
                      type="button"
                      onClick={handleShareLocation}
                      disabled={locationLoading || !selectedConversation}
                      aria-label="Share current location"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/70 text-accent-main hover:bg-accent-main hover:text-white transition-colors border border-white/85 disabled:opacity-40 shrink-0 cursor-pointer"
                      title="Share Location"
                    >
                      {locationLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <MapPin className="w-5 h-5" />}
                    </button>

                    <textarea
                      rows={1}
                      value={messageText}
                      onChange={(e) => {
                        setMessageText(e.target.value);
                        e.target.style.height = 'auto';
                        e.target.style.height = e.target.scrollHeight + 'px';
                      }}
                      placeholder="Write a message..."
                      className="flex-1 !bg-transparent !border-none !shadow-none focus:ring-0 text-sm font-medium py-2.5 px-2 text-text-primary placeholder:text-text-muted resize-none max-h-32 custom-scrollbar overflow-y-auto"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage(e);
                        }
                      }}
                    />

                    <button
                      type="submit"
                      disabled={!messageText.trim() || sending}
                      aria-label="Send message"
                      className="min-w-[44px] min-h-[44px] bg-accent-main hover:bg-accent-hover text-white rounded-full shadow-orange transition-transform duration-[120ms] active:scale-[0.97] disabled:opacity-45 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-5">
              <div className="w-20 h-20 bg-white/65 rounded-3xl flex items-center justify-center shadow-xs border border-white/85">
                <MessageSquare className="w-10 h-10 text-accent-main" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-bold text-xl text-text-primary">Messages</h3>
                <p className="text-xs font-medium text-text-secondary max-w-[260px] mx-auto leading-relaxed">
                  Select a chat thread from the left list to view or send messages.
                </p>
              </div>
              <PremiumButton variant="gold" size="md" onClick={() => navigate('/customer/search')}>
                Find Workers
              </PremiumButton>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CustomerMessages;
