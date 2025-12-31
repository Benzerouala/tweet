"use client"

import { useState } from "react"
import { useOutletContext } from "react-router-dom"
import CreatePost from "../../components/CreatePost"
import Feed from "../../components/Feed"
import "../../styles/Dashboard.css"

export default function DashboardHome() {
  const { user, setUser } = useOutletContext()
  const [newPost, setNewPost] = useState(null)

  const handlePostCreated = (post) => {
    setNewPost(post)
    if (user) {
      setUser({ ...user, threadsCount: (user.threadsCount || 0) + 1 })
    }
  }

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Accueil</h1>
        <p className="dashboard-subtitle">Bienvenue, {user.name}!</p>
      </div>

      <CreatePost onPostCreated={handlePostCreated} />

      <Feed newPost={newPost} />
    </div>
  )
}
