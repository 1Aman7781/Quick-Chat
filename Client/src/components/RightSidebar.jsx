import React from 'react'
import assets from '../assets/assets'
import { useNavigate } from 'react-router-dom'

const RightSidebar = ({ selectedUser, currentUser }) => {
  const navigate = useNavigate()

  const handleVisitProfile = () => {
    navigate('/user-profile', { state: { user: selectedUser } })
  }

  const handleBlockUser = () => {
    alert(`Blocked ${selectedUser.fullName}`)
  }

  // Show current user profile if no user selected
  if (!selectedUser) {
    return (
      <div className="bg-white/20 h-full p-5 text-gray-800 overflow-y-auto">
        <div className="text-center">
          <img 
            src={currentUser?.photoURL || assets.avatar_icon} 
            alt="My Profile" 
            className="w-24 h-24 rounded-full mx-auto mb-4" 
          />
          <h3 className="text-xl font-semibold mb-2">{currentUser?.displayName || currentUser?.email}</h3>
          <p className="text-gray-600 text-sm">{currentUser?.email}</p>
          <button 
            onClick={() => navigate('/profile')}
            className="mt-4 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
          >
            Edit Profile
          </button>
        </div>
      </div>
    )
  }

  // Show selected user profile
  return (
    <div className="bg-white/20 h-full p-5 text-gray-800 overflow-y-auto">
      <div className="text-center mb-6">
        <img 
          src={selectedUser.profilePic || assets.avatar_icon} 
          alt="Profile" 
          className="w-20 h-20 rounded-full mx-auto mb-3" 
        />
        <h3 className="text-lg font-semibold">{selectedUser.fullName}</h3>
      </div>

      <div className="space-y-3">
        <button 
          onClick={handleVisitProfile}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
        >
          Visit Profile
        </button>
        <button 
          onClick={handleBlockUser}
          className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700"
        >
          Block User
        </button>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <h4 className="text-sm font-semibold mb-2">Status</h4>
          <p className="text-sm bg-white/30 p-3 rounded-lg">
            {selectedUser.status || 'Hey there! I am using IBA Chat'}
          </p>
        </div>
      </div>
    </div>
  )
}

export default RightSidebar