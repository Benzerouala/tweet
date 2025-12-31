import User from "../models/User.js";
import Follow from "../models/Follow.js";

class UserService {
  /**
   * Créer un nouvel utilisateur
   */
  async createUser(userData) {
    try {
      const { username, email, password, name } = userData;

      // Vérifier si l'utilisateur existe déjà
      const existingUser = await User.findOne({
        $or: [{ email: email.toLowerCase() }, { username }],
      });

      if (existingUser) {
        if (existingUser.email === email.toLowerCase()) {
          throw new Error("Cet email est déjà utilisé");
        }
        if (existingUser.username === username) {
          throw new Error("Ce nom d'utilisateur est déjà pris");
        }
      }

      // Créer l'utilisateur (le password sera hashé automatiquement)
      const user = await User.create({
        username,
        email,
        password,
        name: name || username,
      });

      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Trouver un utilisateur par email
   */
  async findByEmail(email) {
    try {
      return await User.findOne({ email: email.toLowerCase() }).select(
        "+password"
      );
    } catch (error) {
      throw new Error("Erreur lors de la recherche de l'utilisateur");
    }
  }

  /**
   * Trouver un utilisateur par ID
   */
  async findById(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error("Utilisateur non trouvé");
      }
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Trouver un utilisateur par username
   */
  async findByUsername(username) {
    try {
      const user = await User.findOne({ username });
      if (!user) {
        throw new Error("Utilisateur non trouvé");
      }
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Obtenir le profil public avec statut de suivi
   */
  async getUserProfile(userId, currentUserId = null) {
    try {
      const user = await this.findById(userId);
      const profile = user.getPublicProfile();

      // Si un utilisateur connecté consulte le profil
      if (currentUserId && currentUserId.toString() !== userId.toString()) {
        // Vérifier la relation de suivi
        const followRelation = await Follow.findOne({
          follower: currentUserId,
          following: userId,
        });

        profile.isFollowing = !!followRelation;
        profile.followStatus = followRelation ? followRelation.status : null;
      }

      return profile;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Mettre à jour le profil
   */
  async updateProfile(userId, updateData) {
    try {
      // Champs autorisés à être mis à jour
      const allowedUpdates = [
        "name",
        "bio",
        "location",
        "website",
        "profilePicture",
        "coverImage",
        "isPrivate",
        "language",
      ];

      // Filtrer uniquement les champs autorisés
      const filteredData = {};
      Object.keys(updateData).forEach((key) => {
        if (allowedUpdates.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      const user = await User.findByIdAndUpdate(userId, filteredData, {
        new: true,
        runValidators: true,
      });

      if (!user) {
        throw new Error("Utilisateur non trouvé");
      }

      return user.getPublicProfile();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Mettre à jour la photo de profil
   */
  async updateProfilePicture(userId, imageUrl) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { profilePicture: imageUrl },
        { new: true }
      );

      if (!user) {
        throw new Error("Utilisateur non trouvé");
      }

      return user.getPublicProfile();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Mettre à jour la photo de couverture
   */
  async updateCoverImage(userId, imageUrl) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { coverImage: imageUrl },
        { new: true }
      );

      if (!user) {
        throw new Error("Utilisateur non trouvé");
      }

      return user.getPublicProfile();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Changer le mot de passe
   */
  async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await User.findById(userId).select("+password");

      if (!user) {
        throw new Error("Utilisateur non trouvé");
      }

      // Vérifier l'ancien mot de passe
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        throw new Error("Mot de passe actuel incorrect");
      }

      // Mettre à jour le mot de passe (sera hashé automatiquement)
      user.password = newPassword;
      await user.save();

      return { message: "Mot de passe modifié avec succès" };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Rechercher des utilisateurs
   */
  async searchUsers(query, limit = 20, currentUserId = null) {
    try {
      const users = await User.find({
        $or: [
          { username: { $regex: query, $options: "i" } },
          { name: { $regex: query, $options: "i" } },
        ],
      })
        .select("username name profilePicture bio isVerified isPrivate")
        .limit(limit);

      // Ajouter le statut de suivi
      if (currentUserId) {
        const usersWithFollowStatus = await Promise.all(
          users.map(async (user) => {
            const followRelation = await Follow.findOne({
              follower: currentUserId,
              following: user._id,
            });

            return {
              ...user.toObject(),
              isFollowing: !!followRelation,
              followStatus: followRelation ? followRelation.status : null,
            };
          })
        );

        return usersWithFollowStatus;
      }

      return users;
    } catch (error) {
      throw new Error("Erreur lors de la recherche d'utilisateurs");
    }
  }

  /**
   * Obtenir des suggestions d'utilisateurs
   */
  async getSuggestedUsers(userId, limit = 10) {
    try {
      // Récupérer les IDs des utilisateurs déjà suivis
      const following = await Follow.find({
        follower: userId,
        status: "accepted",
      }).distinct("following");

      // Trouver des utilisateurs non suivis
      const suggestedUsers = await User.find({
        _id: {
          $nin: [...following, userId],
        },
      })
        .select("username name profilePicture bio isVerified")
        .sort({ followersCount: -1 })
        .limit(limit);

      return suggestedUsers;
    } catch (error) {
      throw new Error("Erreur lors de la récupération des suggestions");
    }
  }

  /**
   * Obtenir les statistiques d'un utilisateur
   */
  async getUserStats(userId) {
    try {
      const user = await this.findById(userId);

      return {
        followers: user.followersCount,
        following: user.followingCount,
        threads: user.threadsCount,
        joinedAt: user.createdAt,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Incrémenter le compteur de threads
   */
  async incrementThreadsCount(userId) {
    try {
      await User.findByIdAndUpdate(userId, { $inc: { threadsCount: 1 } });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Décrémenter le compteur de threads
   */
  async decrementThreadsCount(userId) {
    try {
      await User.findByIdAndUpdate(userId, { $inc: { threadsCount: -1 } });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Incrémenter le compteur de followers
   */
  async incrementFollowersCount(userId) {
    try {
      await User.findByIdAndUpdate(userId, { $inc: { followersCount: 1 } });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Décrémenter le compteur de followers
   */
  async decrementFollowersCount(userId) {
    try {
      await User.findByIdAndUpdate(userId, { $inc: { followersCount: -1 } });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Incrémenter le compteur de following
   */
  async incrementFollowingCount(userId) {
    try {
      await User.findByIdAndUpdate(userId, { $inc: { followingCount: 1 } });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Décrémenter le compteur de following
   */
  async decrementFollowingCount(userId) {
    try {
      await User.findByIdAndUpdate(userId, { $inc: { followingCount: -1 } });
    } catch (error) {
      throw error;
    }
  }

  /**
   * Vérifier la disponibilité d'un username
   */
  async checkUsernameAvailability(username) {
    try {
      const isAvailable = await User.isUsernameAvailable(username);
      return { available: isAvailable };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Vérifier la disponibilité d'un email
   */
  async checkEmailAvailability(email) {
    try {
      const isAvailable = await User.isEmailAvailable(email);
      return { available: isAvailable };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Supprimer un utilisateur
   */
  async deleteUser(userId) {
    try {
      await User.findByIdAndDelete(userId);

      // Nettoyer les relations de suivi
      await Follow.deleteMany({
        $or: [{ follower: userId }, { following: userId }],
      });

      return { message: "Utilisateur supprimé avec succès" };
    } catch (error) {
      throw error;
    }
  }
}

export default new UserService();
