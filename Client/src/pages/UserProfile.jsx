import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import assets from '../assets/assets'

const UserProfile = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const user = location.state?.user
  const [activeTab, setActiveTab] = useState('photos')

  if (!user) {
    navigate('/')
    return null
  }

  // Dummy photos and videos for each user
  const userMedia = {
    '1': { // Alice
      photos: [assets.pic1, assets.pic2, assets.pic3, assets.pic4],
      videos: ['https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4']
    },
    '2': { // Bob
      photos: [assets.pic2, assets.pic4, assets.pic1],
      videos: ['https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4']
    },
    '3': { // Carol
      photos: [assets.pic3, assets.pic1, assets.pic2, assets.pic4],
      videos: []
    },
    '4': { // David
      photos: [assets.pic4, assets.pic3],
      videos: ['https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4']
    },
    '5': { // Emma
      photos: [assets.pic1, assets.pic3, assets.pic4, assets.pic2],
      videos: ['https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4']
    }
  }

  const currentMedia = userMedia[user.uid] || { photos: [], videos: [] }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-violet-200 p-4">
      <div className="max-w-4xl mx-auto bg-white/30 rounded-2xl p-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button 
            onClick={() => navigate('/')}
            className="text-gray-600 hover:text-gray-800 text-2xl"
          >
            ←
          </button>
          <img 
            src={user.profilePic || assets.avatar_icon} 
            alt="Profile" 
            className="w-20 h-20 rounded-full" 
          />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{user.fullName}</h1>
            <p className="text-gray-600">{user.status || 'Hey there! I am using IBA Chat'}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('photos')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'photos' 
                ? 'bg-purple-600 text-white' 
                : 'bg-white/50 text-gray-700 hover:bg-white/70'
            }`}
          >
            Photos ({currentMedia.photos.length})
          </button>
          <button
            onClick={() => setActiveTab('videos')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'videos' 
                ? 'bg-purple-600 text-white' 
                : 'bg-white/50 text-gray-700 hover:bg-white/70'
            }`}
          >
            Videos ({currentMedia.videos.length})
          </button>
        </div>

        {/* Content */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {activeTab === 'photos' && currentMedia.photos.map((photo, index) => (
            <div key={index} className="aspect-square bg-white/50 rounded-lg overflow-hidden">
              <img 
                src={photo} 
                alt={`Photo ${index + 1}`}
                className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
              />
            </div>
          ))}
          
          {activeTab === 'videos' && currentMedia.videos.map((video, index) => (
            <div key={index} className="aspect-square bg-white/50 rounded-lg overflow-hidden">
              <video 
                src={video}
                className="w-full h-full object-cover"
                controls
                poster={assets.avatar_icon}
              />
            </div>
          ))}
        </div>

        {/* Empty State */}
        {((activeTab === 'photos' && currentMedia.photos.length === 0) || 
          (activeTab === 'videos' && currentMedia.videos.length === 0)) && (
          <div className="text-center py-12">
            <p className="text-gray-500">No {activeTab} uploaded yet</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserProfile