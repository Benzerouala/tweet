import Thread from "../models/Thread.js";
import Like from "../models/Like.js";
import Reply from "../models/Reply.js";
import Follow from "../models/Follow.js";
import User from "../models/User.js";
import userService from "./userService.js";

class ThreadService {
  /**
   * Créer un thread
   */
  async createThread(authorId, content, media = null) {
    try {
      const thread = await Thread.create({
        author: authorId,
        content,
        media,
      });

      // Incrémenter le compteur de threads de l'utilisateur
      await userService.incrementThreadsCount(authorId);

      // Populate l'auteur
      await thread.populate(
        "author",
        "username name profilePicture isVerified"
      );

      return thread;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtenir tous les threads avec pagination et respect de la confidentialité
   */
  async getAllThreads(page = 1, limit = 20, currentUserId = null) {
    try {
      const skip = (page - 1) * limit;

      const privateUsers = await User.find({ isPrivate: true }).select("_id");
      const privateUserIds = privateUsers.map((user) => user._id);

      let followedPrivateUsers = [];
      if (currentUserId) {
        const follows = await Follow.find({
          follower: currentUserId,
          status: "accepted",
        }).select("following");
        followedPrivateUsers = follows.map((f) => f.following.toString());
      }

      const query = {
        $or: [
          // Threads des comptes publics
          { author: { $nin: privateUserIds } },
          // Threads de l'utilisateur connecté
          ...(currentUserId ? [{ author: currentUserId }] : []),
          // Threads des comptes privés suivis
          ...(followedPrivateUsers.length > 0
            ? [{ author: { $in: followedPrivateUsers } }]
            : []),
        ],
      };

      const threads = await Thread.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate(
          "author",
          "username name profilePicture isVerified isPrivate"
        );

      const total = await Thread.countDocuments(query);

      // Ajouter isLiked pour chaque thread
      let threadsWithLikes = threads;
      if (currentUserId) {
        threadsWithLikes = await Promise.all(
          threads.map(async (thread) => {
            const isLiked = await Like.exists({
              user: currentUserId,
              thread: thread._id,
            });

            return {
              ...thread.toObject(),
              isLiked: !!isLiked,
            };
          })
        );
      }

      return {
        threads: threadsWithLikes,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalThreads: total,
          hasMore: skip + threads.length < total,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtenir un thread par ID avec vérification de confidentialité
   */
  async getThreadById(threadId, currentUserId = null) {
    try {
      const thread = await Thread.findById(threadId).populate(
        "author",
        "username name profilePicture isVerified isPrivate"
      );

      if (!thread) {
        throw new Error("Thread non trouvé");
      }

      if (thread.author.isPrivate) {
        // Si compte privé, vérifier si c'est l'auteur ou un follower accepté
        if (
          !currentUserId ||
          currentUserId.toString() !== thread.author._id.toString()
        ) {
          const followRelation = await Follow.findOne({
            follower: currentUserId,
            following: thread.author._id,
            status: "accepted",
          });

          if (!followRelation) {
            throw new Error("Ce thread est privé");
          }
        }
      }

      const threadData = thread.toObject();

      // Vérifier si l'utilisateur a liké
      if (currentUserId) {
        const isLiked = await Like.exists({
          user: currentUserId,
          thread: threadId,
        });
        threadData.isLiked = !!isLiked;
      }

      // Récupérer les réponses
      const replies = await Reply.find({ thread: threadId })
        .sort({ createdAt: -1 })
        .populate("author", "username name profilePicture isVerified");

      threadData.replies = replies;

      return threadData;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtenir les threads d'un utilisateur avec vérification de confidentialité
   */
  async getUserThreads(userId, page = 1, limit = 20, currentUserId = null) {
    try {
      const targetUser = await User.findById(userId);
      if (!targetUser) {
        throw new Error("Utilisateur non trouvé");
      }

      // Si compte privé et pas l'auteur
      if (
        targetUser.isPrivate &&
        (!currentUserId || currentUserId.toString() !== userId.toString())
      ) {
        // Vérifier si relation de suivi acceptée
        const followRelation = await Follow.findOne({
          follower: currentUserId,
          following: userId,
          status: "accepted",
        });

        if (!followRelation) {
          throw new Error("Ce compte est privé");
        }
      }

      const skip = (page - 1) * limit;

      const threads = await Thread.find({ author: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate(
          "author",
          "username name profilePicture isVerified isPrivate"
        );

      const total = await Thread.countDocuments({ author: userId });

      return {
        threads,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalThreads: total,
          hasMore: skip + threads.length < total,
        },
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Supprimer un thread
   */
  async deleteThread(threadId, userId) {
    try {
      const thread = await Thread.findById(threadId);

      if (!thread) {
        throw new Error("Thread non trouvé");
      }

      // Vérifier que l'utilisateur est l'auteur
      if (thread.author.toString() !== userId) {
        throw new Error("Non autorisé à supprimer ce thread");
      }

      // Supprimer le thread
      await Thread.findByIdAndDelete(threadId);

      // Supprimer les likes et replies associés
      await Like.deleteMany({ thread: threadId });
      await Reply.deleteMany({ thread: threadId });

      // Décrémenter le compteur
      await userService.decrementThreadsCount(userId);

      return { message: "Thread supprimé avec succès" };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Mettre à jour un thread
   */
  async updateThread(threadId, userId, content, media = null) {
    try {
      const thread = await Thread.findById(threadId);

      if (!thread) {
        throw new Error("Thread non trouvé");
      }

      // Vérifier que l'utilisateur est l'auteur
      if (thread.author.toString() !== userId) {
        throw new Error("Non autorisé à modifier ce thread");
      }

      // Mettre à jour le contenu si fourni
      if (content !== undefined && content !== null) {
        if (content.trim().length === 0) {
          throw new Error("Le contenu ne peut pas être vide");
        }
        if (content.length > 500) {
          throw new Error("Le contenu ne peut pas dépasser 500 caractères");
        }
        thread.content = content;
      }

      // Mettre à jour le media si fourni
      if (media !== null) {
        thread.media = media;
      }

      await thread.save();

      // Populate l'auteur pour le retourner
      await thread.populate(
        "author",
        "username name profilePicture isVerified"
      );

      return thread;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Liker un thread
   */
  async likeThread(threadId, userId) {
    try {
      const thread = await Thread.findById(threadId);

      if (!thread) {
        throw new Error("Thread non trouvé");
      }

      // Vérifier si déjà liké
      const existingLike = await Like.findOne({
        user: userId,
        thread: threadId,
      });

      if (existingLike) {
        throw new Error("Vous avez déjà liké ce thread");
      }

      // Créer le like
      await Like.create({ user: userId, thread: threadId });

      // Incrémenter le compteur
      thread.likesCount += 1;
      await thread.save();

      return { message: "Thread liké", likesCount: thread.likesCount };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Unliker un thread
   */
  async unlikeThread(threadId, userId) {
    try {
      const thread = await Thread.findById(threadId);

      if (!thread) {
        throw new Error("Thread non trouvé");
      }

      // Supprimer le like
      const result = await Like.findOneAndDelete({
        user: userId,
        thread: threadId,
      });

      if (!result) {
        throw new Error("Like non trouvé");
      }

      // Décrémenter le compteur
      thread.likesCount = Math.max(0, thread.likesCount - 1);
      await thread.save();

      return { message: "Like retiré", likesCount: thread.likesCount };
    } catch (error) {
      throw error;
    }
  }
}

export default new ThreadService();
