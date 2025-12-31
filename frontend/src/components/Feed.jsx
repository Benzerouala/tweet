"use client";

import { useState, useEffect } from "react";
import PostCard from "./PostCard";
import "../styles/Feed.css";

const Feed = ({ newPost }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

  const fetchPosts = async (pageNum = 1) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      };

      const response = await fetch(
        `${API_URL}/threads?page=${pageNum}&limit=10`,
        {
          method: "GET",
          headers,
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({
          message: `Erreur serveur (${response.status})`,
        }));
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        if (pageNum === 1) {
          setPosts(data.data.threads);
        } else {
          setPosts((prev) => [...prev, ...data.data.threads]);
        }
        setHasMore(data.data.pagination.hasMore);
        setError("");
      } else {
        setError(data.message || "Erreur lors du chargement des posts");
      }
    } catch (err) {
      const isNetworkError = err.message.includes("fetch");
      const errorMessage = isNetworkError
        ? `Impossible de se connecter au serveur (${API_URL}). Vérifiez que le backend est démarré.`
        : err.message || "Erreur inconnue";

      setError(errorMessage);
      console.error("Erreur lors du chargement des posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(1);
  }, []);

  useEffect(() => {
    if (newPost) {
      setPosts((prev) => [newPost, ...prev]);
    }
  }, [newPost]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage);
  };

  const handleDelete = (postId) => {
    setPosts((prev) => prev.filter((post) => post._id !== postId));
  };

  const handlePostUpdate = (postId, updatedData) => {
    setPosts((prev) =>
      prev.map((post) =>
        post._id === postId ? { ...post, ...updatedData } : post
      )
    );
  };

  if (loading) {
    return <div className="feed-loading">Chargement des posts...</div>;
  }

  if (error) {
    return (
      <div className="feed-error">
        <p>{error}</p>
        <button
          onClick={() => {
            setLoading(true);
            setError("");
            fetchPosts(1);
          }}
          className="retry-btn"
        >
          Réessayer
        </button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="feed-empty">
        <p>Aucun post pour le moment</p>
        <p className="feed-empty-subtitle">Soyez le premier à publier !</p>
      </div>
    );
  }

  return (
    <div className="feed">
      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          onDelete={handleDelete}
          onUpdate={handlePostUpdate}
        />
      ))}

      {hasMore && (
        <button onClick={handleLoadMore} className="load-more-btn">
          Charger plus
        </button>
      )}
    </div>
  );
};

export default Feed;
