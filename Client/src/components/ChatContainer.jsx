import React, { useState, useEffect, useRef } from 'react'
import assets from '../assets/assets'
import { useAuth } from '../context/AuthContext'

const ChatContainer = ({ selectedUser }) => {
  const { user } = useAuth()
  const [messages, setMessages] = useState({})
  const [newMessage, setNewMessage] = useState('')
  const [contextMenu, setContextMenu] = useState(null)
  const [editingMessage, setEditingMessage] = useState(null)
  const [editText, setEditText] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    // Load messages from localStorage
    const savedMessages = JSON.parse(localStorage.getItem('chatMessages') || '{}')
    setMessages(savedMessages)
  }, [])

  useEffect(() => {
    // Save messages to localStorage whenever messages change
    localStorage.setItem('chatMessages', JSON.stringify(messages))
  }, [messages])

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, selectedUser])

  useEffect(() => {
    // Close context menu when clicking outside
    const handleClickOutside = () => setContextMenu(null)
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const sendMessage = (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedUser) return

    const message = {
      id: Date.now(),
      text: newMessage,
      senderId: user.uid,
      receiverId: selectedUser.uid,
      timestamp: new Date().toISOString(),
      edited: false
    }

    // Create conversation key (sorted UIDs for consistent key)
    const conversationKey = [user.uid, selectedUser.uid].sort().join('_')
    
    setMessages(prev => ({
      ...prev,
      [conversationKey]: [...(prev[conversationKey] || []), message]
    }))
    setNewMessage('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (newMessage.trim()) {
        sendMessage(e)
      }
    }
  }

  const handleRightClick = (e, message) => {
    e.preventDefault()
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      messageId: message.id,
      isOwn: message.senderId === user.uid
    })
  }

  const deleteMessage = (messageId) => {
    const conversationKey = [user.uid, selectedUser.uid].sort().join('_')
    setMessages(prev => ({
      ...prev,
      [conversationKey]: prev[conversationKey].filter(msg => msg.id !== messageId)
    }))
    setContextMenu(null)
  }

  if (!selectedUser) {
    return (
      <div className="flex items-center justify-center h-full bg-white/10">
        <div className="text-center text-gray-600">
          <img src={assets.logo} alt="Logo" className="mx-auto mb-4 w-20 opacity-50" />
          <p>Select a user to start chatting</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-white/50">
      {/* Chat Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-500">
        <img 
          src={selectedUser.profilePic || assets.avatar_icon} 
          alt="" 
          className="w-10 h-10 rounded-full" 
        />
        <div>
          <h3 className="text-gray-800 font-semibold">{selectedUser.fullName}</h3>
          <p className="text-gray-600 text-sm">{selectedUser.status}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {(() => {
          const conversationKey = [user.uid, selectedUser.uid].sort().join('_')
          return (messages[conversationKey] || []).map((message) => {
          const isOwn = message.senderId === user.uid
          return (
            <div key={message.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2`}>
              <div 
                onContextMenu={(e) => handleRightClick(e, message)}
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl relative cursor-pointer ${
                  isOwn 
                    ? 'bg-blue-500 text-white rounded-br-md shadow-md hover:bg-blue-600' 
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md shadow-sm hover:bg-gray-50'
                }`}>
                <p className="text-sm">{message.text}</p>
                <div className="flex items-center justify-end gap-1 mt-1">
                  <p className={`text-xs ${
                    isOwn ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </p>
                  {isOwn && (
                    <span className="text-blue-100 text-xs">✓✓</span>
                  )}
                </div>
                {/* Message tail */}
                <div className={`absolute top-0 w-0 h-0 ${
                  isOwn 
                    ? 'right-0 -mr-2 border-l-8 border-l-blue-500 border-t-8 border-t-transparent border-b-8 border-b-transparent'
                    : 'left-0 -ml-2 border-r-8 border-r-white border-t-8 border-t-transparent border-b-8 border-b-transparent'
                }`}></div>
              </div>
            </div>
          )
        })
        })()}
        <div ref={messagesEndRef} />
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div 
          className="fixed bg-white border border-gray-300 rounded-lg shadow-lg py-2 z-50"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          {contextMenu.isOwn && (
            <button
              onClick={() => deleteMessage(contextMenu.messageId)}
              className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 text-sm"
            >
              Delete Message
            </button>
          )}
          <button
            onClick={() => setContextMenu(null)}
            className="w-full text-left px-4 py-2 hover:bg-gray-50 text-gray-600 text-sm"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Message Input */}
      <form onSubmit={sendMessage} className="p-4 border-t border-gray-300">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message and press Enter..."
            className="flex-1 bg-white px-4 py-2 rounded-full outline-none border border-gray-300"
          />
          <button 
            type="submit" 
            className="p-2 text-blue-500 hover:text-blue-400"
          >
            <img src={assets.send_button} alt="Send" className="w-6 h-6" />
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChatContainer