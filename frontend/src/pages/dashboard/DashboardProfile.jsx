"use client";

import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import PostCard from "../../components/PostCard";
import "../../styles/DashboardProfile.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function DashboardProfile() {
  const { user } = useOutletContext();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("posts");

  useEffect(() => {
    if (user && user._id) {
      fetchUserPosts();
    }
  }, [user]);

  const fetchUserPosts = async () => {
    if (!user?._id || user._id === "undefined") return; // Added check for "undefined" string

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      console.log("[v0] Fetching posts for user:", user._id);

      const response = await fetch(`${API_URL}/threads/user/${user._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        const postsArray = data.data?.threads || data.data || [];
        console.log("[v0] Posts fetched successfully:", postsArray.length);
        setPosts(postsArray);
      } else {
        setError(data.message || "Erreur lors du chargement des posts");
      }
    } catch (err) {
      setError("Erreur lors du chargement des posts");
      console.error("Error fetching user posts:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = (postId) => {
    setPosts((prev) => prev.filter((post) => post._id !== postId));
  };

  const handleUpdatePost = (postId, updatedData) => {
    setPosts((prev) =>
      prev.map((post) =>
        post._id === postId ? { ...post, ...updatedData } : post
      )
    );
  };

  return (
    <div className="profile-page">
      {/* Logo Section */}
      <div className="profile-logo-section">
        <div className="profile-logo-wrapper">
          <div className="profile-logo-icon">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
          </div>
          <h1 className="profile-logo-text">Réseau Social</h1>
        </div>
        <p className="profile-logo-subtitle">
          Plateforme de réseau social moderne
        </p>
      </div>

      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-cover">
          {user.coverImage ? (
            <img
              src={user.coverImage || "/placeholder.svg"}
              alt="Cover"
              className="profile-cover-image"
            />
          ) : (
            <div className="profile-cover" />
          )}
        </div>

        <div className="profile-header-content">
          <div className="profile-avatar-wrapper">
            <img
              src={
                user.profilePicture ||
                `https://ui-avatars.com/api/?name=${
                  user.username || "/placeholder.svg"
                }&size=200&background=9333ea&color=fff&bold=true`
              }
              alt={user.username}
              className="profile-avatar"
              onError={(e) => {
                e.target.src = `https://ui-avatars.com/api/?name=${user.username}&size=200&background=9333ea&color=fff&bold=true`;
              }}
            />
          </div>

          <div className="profile-info">
            <div className="profile-name-section">
              <h2 className="profile-name">
                {user.name || user.username}
                {user.isVerified && (
                  <span className="profile-verified-badge">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </span>
                )}
              </h2>
              <p className="profile-username">@{user.username}</p>
            </div>

            <div className="profile-actions">
              <button className="profile-edit-btn">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 012.828 0l4 4a2 2 0 11-2.827 0l-1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
                Modifier
              </button>
              <button className="profile-share-btn">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
                Partager
              </button>
            </div>
          </div>

          {user.bio && <p className="profile-bio">{user.bio}</p>}

          <div className="profile-meta">
            {user.location && (
              <div className="profile-meta-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.828 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                {user.location}
              </div>
            )}
            {user.website && (
              <div className="profile-meta-item">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
                <a
                  href={user.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="profile-meta-link"
                >
                  {user.website}
                </a>
              </div>
            )}
            <div className="profile-meta-item">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Membre depuis{" "}
              {new Date(user.createdAt).toLocaleDateString("fr-FR", {
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>

          {/* Stats */}
          <div className="profile-stats">
            <div className="profile-stat">
              <div className="profile-stat-number">
                {user.threadsCount || 0}
              </div>
              <div className="profile-stat-label">Posts</div>
            </div>
            <div className="profile-stat">
              <div className="profile-stat-number">
                {user.followersCount || 0}
              </div>
              <div className="profile-stat-label">Abonnés</div>
            </div>
            <div className="profile-stat">
              <div className="profile-stat-number">
                {user.followingCount || 0}
              </div>
              <div className="profile-stat-label">Abonnements</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button
          className={`profile-tab ${activeTab === "posts" ? "active" : ""}`}
          onClick={() => setActiveTab("posts")}
        >
          Posts
        </button>
        <button
          className={`profile-tab ${activeTab === "media" ? "active" : ""}`}
          onClick={() => setActiveTab("media")}
        >
          Médias
        </button>
        <button
          className={`profile-tab ${activeTab === "likes" ? "active" : ""}`}
          onClick={() => setActiveTab("likes")}
        >
          J'aime
        </button>
      </div>

      {/* Posts Section */}
      <div className="profile-posts-section">
        {error && <div className="profile-error">{error}</div>}

        {loading ? (
          <div className="profile-loading">Chargement de vos posts...</div>
        ) : posts.length === 0 ? (
          <div className="profile-posts-empty">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
              />
            </svg>
            <h3>Aucun post pour le moment</h3>
            <p>Commencez à partager vos idées avec la communauté</p>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onDelete={handleDeletePost}
              onUpdate={handleUpdatePost}
            />
          ))
        )}
      </div>
    </div>
  );
}
