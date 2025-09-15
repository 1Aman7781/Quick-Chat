import React, { useState, useEffect } from 'react'
import assets from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase/config'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

const Sidebar = ({ selectedUser, setSelectedUser }) => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [users, setUsers] = useState([])
  const [onlineUsers, setOnlineUsers] = useState(new Set())
  const [showMenu, setShowMenu] = useState(false)
  const [unreadCounts, setUnreadCounts] = useState({})

  useEffect(() => {
    if (user) {
      fetchUsers()
      updateUnreadCounts()
      const interval = setInterval(() => {
        fetchUsers()
        updateUnreadCounts()
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [user])

  const updateUnreadCounts = () => {
    const messages = JSON.parse(localStorage.getItem('chatMessages') || '{}')
    const readStatus = JSON.parse(localStorage.getItem('messageReadStatus') || '{}')
    const counts = {}
    
    Object.keys(messages).forEach(userId => {
      if (userId !== user?.uid) {
        const userMessages = messages[userId] || []
        const unreadCount = userMessages.filter(msg => 
          msg.senderId !== user?.uid && !readStatus[msg.id]
        ).length
        if (unreadCount > 0) {
          counts[userId] = unreadCount
        }
      }
    })
    
    setUnreadCounts(counts)
  }

  const markMessagesAsRead = (userId) => {
    const messages = JSON.parse(localStorage.getItem('chatMessages') || '{}')
    const readStatus = JSON.parse(localStorage.getItem('messageReadStatus') || '{}')
    
    const userMessages = messages[userId] || []
    userMessages.forEach(msg => {
      if (msg.senderId !== user?.uid) {
        readStatus[msg.id] = true
      }
    })
    
    localStorage.setItem('messageReadStatus', JSON.stringify(readStatus))
    setUnreadCounts(prev => ({ ...prev, [userId]: 0 }))
  }

  const fetchUsers = async () => {
    // Use localStorage to store and retrieve users
    const storedUsers = JSON.parse(localStorage.getItem('chatUsers') || '[]')
    const currentUserData = {
      uid: user?.uid,
      fullName: user?.displayName || user?.email,
      email: user?.email,
      profilePic: user?.photoURL || '',
      isOnline: true,
      lastSeen: new Date().toISOString()
    }
    
    // Add current user if not exists
    if (user && !storedUsers.find(u => u.uid === user.uid)) {
      storedUsers.push(currentUserData)
      localStorage.setItem('chatUsers', JSON.stringify(storedUsers))
    }
    
    // Update current user's online status
    const updatedUsers = storedUsers.map(u => 
      u.uid === user?.uid ? { ...u, isOnline: true } : u
    )
    localStorage.setItem('chatUsers', JSON.stringify(updatedUsers))
    
    // Filter out current user from display
    const otherUsers = updatedUsers.filter(u => u.uid !== user?.uid)
    setUsers(otherUsers)
    
    // Set online status
    const online = new Set(otherUsers.filter(u => u.isOnline).map(u => u.uid))
    setOnlineUsers(online)
  }

  const handleLogout = async () => {
    try {
      // Set user offline in localStorage
      if (user?.uid) {
        const storedUsers = JSON.parse(localStorage.getItem('chatUsers') || '[]')
        const updatedUsers = storedUsers.map(u => 
          u.uid === user.uid ? { ...u, isOnline: false, lastSeen: new Date().toISOString() } : u
        )
        localStorage.setItem('chatUsers', JSON.stringify(updatedUsers))
      }
      
      await signOut(auth)
      navigate('/login')
    } catch (error) {
      console.error('Logout error:', error)
      navigate('/login')
    }
  }

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div 
      className="bg-white/20 h-full p-5 overflow-y-scroll text-gray-800"
      onClick={() => setShowMenu(false)}
    >
      <div className="p-5">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <img src={assets.logo} alt="logo" className="max-w-12" />
            <div className="text-xl font-bold text-purple-600">
              Quick Chat
            </div>
          </div>
          <div className="relative">
            <button 
              onClick={(e) => {
                e.stopPropagation()
                setShowMenu(!showMenu)
              }}
              className="text-gray-600 hover:text-gray-800 p-2 text-xl font-bold"
            >
              ⋮
            </button>
            {showMenu && (
              <div className="absolute top-full right-0 z-20 w-32 bg-white border border-gray-300 rounded-md shadow-lg">
                <button 
                  onClick={() => {
                    navigate('/profile')
                    setShowMenu(false)
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-gray-800"
                >
                  Edit Profile
                </button>
                <hr className="border-gray-200" />
                <button 
                  onClick={() => {
                    handleLogout()
                    setShowMenu(false)
                  }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-red-600"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/30 rounded-full flex items-center gap-2 py-3 px-4">
          <img src={assets.search_icon} alt="Search" className="w-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none outline-none text-gray-800 text-xs
            placeholder-gray-600 flex-1"
            placeholder="Search User..."
          />
        </div>
      </div>

      <div className='flex flex-col'>
        {filteredUsers.map((u) => {
          const isOnline = onlineUsers.has(u.uid) || u.isOnline
          const unreadCount = unreadCounts[u.uid] || 0
          return (
            <div 
              onClick={() => {
                setSelectedUser(u)
                markMessagesAsRead(u.uid)
              }}
              key={u.uid} 
              className={`relative flex items-center gap-2 p-2 pl-4 rounded
              cursor-pointer max-sm:text-sm hover:bg-white/40 ${
                selectedUser?.uid === u.uid ? 'bg-white/50' : ''
              }`}
            >
              <div className="relative">
                <img 
                  src={u.profilePic || assets.avatar_icon} 
                  alt="" 
                  className='w-[35px] aspect-[1/1] rounded-full' 
                />
                <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                  isOnline ? 'bg-green-500' : 'bg-gray-400'
                }`}></div>
              </div>
              <div className='flex flex-col leading-5 flex-1'>
                <p className="truncate">{u.fullName}</p>
                <span className={`text-xs ${
                  isOnline ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              {unreadCount > 0 && (
                <div className='bg-red-500 text-white text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center px-1'>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Sidebar