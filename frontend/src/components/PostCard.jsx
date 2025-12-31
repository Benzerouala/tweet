"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/PostCard.css";

const PostCard = ({ post, onDelete, onUpdate }) => {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editMediaFile, setEditMediaFile] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
  const currentUserId = localStorage.getItem("userId");
  const isAuthor =
    currentUserId === post.author?._id || currentUserId === post.author;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}j`;

    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
    });
  };

  const handleLikeClick = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const endpoint = isLiked ? "unlike" : "like";
      const response = await fetch(
        `${API_URL}/threads/${post._id}/${endpoint}`,
        {
          method: isLiked ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setIsLiked(!isLiked);
        setLikesCount(data.data.likesCount);

        if (onUpdate) {
          onUpdate(post._id, {
            likesCount: data.data.likesCount,
            isLiked: !isLiked,
          });
        }
      }
    } catch (err) {
      console.error("Erreur lors du like:", err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce post ?")) {
      return;
    }

    setIsDeleting(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_URL}/threads/${post._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success && onDelete) {
        onDelete(post._id);
      }
    } catch (err) {
      console.error("Erreur lors de la suppression:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditContent(post.content);
    setEditMediaFile(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(post.content);
    setEditMediaFile(null);
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim()) {
      alert("Le contenu ne peut pas être vide");
      return;
    }

    if (editContent.length > 500) {
      alert("Le contenu ne peut pas dépasser 500 caractères");
      return;
    }

    setIsUpdating(true);
    const token = localStorage.getItem("token");

    try {
      const formData = new FormData();
      formData.append("content", editContent);

      if (editMediaFile) {
        formData.append("media", editMediaFile);
      }

      const response = await fetch(`${API_URL}/threads/${post._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        if (onUpdate) {
          onUpdate(post._id, {
            content: data.data.content,
            media: data.data.media,
          });
        }
        // Reset edit mode
        setIsEditing(false);
        setEditMediaFile(null);
        // Update post content locally
        post.content = data.data.content;
        if (data.data.media) {
          post.media = data.data.media;
        }
      } else {
        alert(data.message || "Erreur lors de la mise à jour");
      }
    } catch (err) {
      console.error("Erreur lors de la mise à jour:", err);
      alert("Erreur lors de la mise à jour du post");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleMediaChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "video/mp4",
        "video/webm",
      ];
      if (!allowedTypes.includes(file.type)) {
        alert("Type de fichier non supporté");
        return;
      }
      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert("Le fichier ne peut pas dépasser 10MB");
        return;
      }
      setEditMediaFile(file);
    }
  };

  // Helper function to get the correct media URL
  const getMediaUrl = () => {
    if (!post.media) return null;

    let mediaPath = "";

    if (typeof post.media === "object" && post.media.url) {
      mediaPath = post.media.url;
    } else if (typeof post.media === "string") {
      mediaPath = post.media;
    } else {
      return null;
    }

    // Ensure it starts with /
    if (!mediaPath.startsWith("/")) {
      mediaPath = "/" + mediaPath;
    }

    const BASE_URL = API_URL.replace("/api", "");
    return `${BASE_URL}${mediaPath}`;
  };

  const getMediaType = () => {
    if (!post.media) return null;

    // Si media est un objet avec type
    if (typeof post.media === "object" && post.media.type) {
      return post.media.type;
    }

    // Sinon, deviner par l'extension
    const url = typeof post.media === "string" ? post.media : post.media?.url;
    if (url) {
      if (url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) return "image";
      if (url.match(/\.(mp4|webm|ogg)$/i)) return "video";
    }

    return "image"; // Par défaut
  };

  const isOwnMedia = (url) => {
    if (!url) return false;
    return url.includes("/uploads/") || url.startsWith("/uploads");
  };

  const authorName = post.author?.name || "Utilisateur inconnu";
  const authorUsername = post.author?.username || "unknown";
  const authorPicture = post.author?.profilePicture || "/placeholder.svg";
  const isVerified = post.author?.isVerified || false;

  const mediaUrl = getMediaUrl();
  const mediaType = getMediaType();

  return (
    <div className="post-card">
      <div className="post-header">
        <Link to={`/profile/${authorUsername}`} className="post-author">
          <img
            src={authorPicture || "/placeholder.svg"}
            alt={authorUsername}
            className="post-avatar"
            {...(isOwnMedia(authorPicture) && { crossOrigin: "anonymous" })}
            onError={(e) => {
              e.target.src = "/placeholder.svg";
            }}
          />
          <div className="post-author-info">
            <div className="post-author-name">
              {authorName}
              {isVerified && <span className="verified-badge">✓</span>}
            </div>
            <div className="post-author-username">@{authorUsername}</div>
          </div>
        </Link>

        <div className="post-meta">
          <span className="post-time">{formatDate(post.createdAt)}</span>
          {isAuthor && !isEditing && (
            <div className="post-actions-author">
              <button
                onClick={handleEdit}
                className="post-edit-btn"
                title="Modifier"
              >
                ✏️
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="post-delete-btn"
                title="Supprimer"
              >
                🗑️
              </button>
            </div>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="post-edit-form">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="post-edit-textarea"
            maxLength={500}
            rows={4}
            placeholder="Modifier votre post..."
          />
          <div className="post-edit-char-count">{editContent.length}/500</div>

          <div className="post-edit-media">
            <label
              htmlFor={`edit-media-${post._id}`}
              className="post-edit-media-label"
            >
              📎 Changer le média
            </label>
            <input
              id={`edit-media-${post._id}`}
              type="file"
              accept="image/*,video/*"
              onChange={handleMediaChange}
              className="post-edit-media-input"
            />
            {editMediaFile && (
              <span className="post-edit-media-name">{editMediaFile.name}</span>
            )}
          </div>

          <div className="post-edit-actions">
            <button
              onClick={handleCancelEdit}
              className="post-edit-cancel-btn"
              disabled={isUpdating}
            >
              Annuler
            </button>
            <button
              onClick={handleSaveEdit}
              className="post-edit-save-btn"
              disabled={isUpdating}
            >
              {isUpdating ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="post-content">{post.content}</div>

          {mediaUrl && (
            <div className="post-media">
              {mediaType === "image" ? (
                <img
                  src={mediaUrl || "/placeholder.svg"}
                  alt="Post media"
                  className="post-media-img"
                  {...(isOwnMedia(mediaUrl) && { crossOrigin: "anonymous" })}
                  onError={(e) => {
                    console.error("Erreur chargement image:", mediaUrl);
                    e.target.style.display = "none";
                  }}
                />
              ) : mediaType === "video" ? (
                <video
                  src={mediaUrl}
                  controls
                  className="post-media-video"
                  {...(isOwnMedia(mediaUrl) && { crossOrigin: "anonymous" })}
                  onError={(e) => {
                    console.error("Erreur chargement vidéo:", mediaUrl);
                    e.target.style.display = "none";
                  }}
                />
              ) : null}
            </div>
          )}

          <div className="post-actions">
            <button
              onClick={handleLikeClick}
              className={`post-action-btn ${isLiked ? "liked" : ""}`}
            >
              <span className="action-icon">{isLiked ? "❤️" : "🤍"}</span>
              <span className="action-count">{likesCount}</span>
            </button>

            <button className="post-action-btn">
              <span className="action-icon">💬</span>
              <span className="action-count">{post.repliesCount || 0}</span>
            </button>

            <button className="post-action-btn">
              <span className="action-icon">🔄</span>
              <span className="action-count">{post.repostsCount || 0}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default PostCard;
