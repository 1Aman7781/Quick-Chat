import React, { useState } from 'react'
import Sidebar from '../components/Sidebar'
import ChatContainer from '../components/ChatContainer'
import RightSidebar from '../components/RightSidebar'
import { useAuth } from '../context/AuthContext'

const HomePage = () => {
  const [selectedUser, setSelectedUser] = useState(null)
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-violet-200">
        <div className="text-gray-800 text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className='w-full h-screen bg-gradient-to-br from-purple-100 to-violet-200'>
      <div className='grid grid-cols-[1fr_2fr_1fr] h-full'>
        <Sidebar selectedUser={selectedUser} setSelectedUser={setSelectedUser} />
        <ChatContainer selectedUser={selectedUser} />
        <RightSidebar selectedUser={selectedUser} currentUser={user} />
      </div>
    </div>
  )
}

export default HomePage