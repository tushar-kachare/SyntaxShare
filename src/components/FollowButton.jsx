import { useState, useEffect } from "react";
import { doc, getDoc, setDoc, deleteDoc, increment, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import { UserPlus, UserCheck, Loader2 } from "lucide-react";

const FollowButton = ({ targetUserId, onFollowChange }) => {
  const { user } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  useEffect(() => {
    const checkFollowStatus = async () => {
      if (!user || !targetUserId) {
        setCheckingStatus(false);
        return;
      }

      try {
        const followRef = doc(db, "users", targetUserId, "followers", user.uid);
        const followSnap = await getDoc(followRef);
        setIsFollowing(followSnap.exists());
      } catch (error) {
        console.error("Error checking follow status:", error);
      } finally {
        setCheckingStatus(false);
      }
    };

    checkFollowStatus();
  }, [user, targetUserId]);

  const handleFollow = async () => {
    if (!user) return alert("Please login to follow users.");
    if (loading) return;

    setLoading(true);
    try {
      // We can't use batch easily with different collections if we want to be atomic without proper setup, but separate writes are okay for now or use runTransaction.
      // Actually, let's use simple writes for simplicity as batch requires refs.
      
      const targetUserRef = doc(db, "users", targetUserId);
      const currentUserRef = doc(db, "users", user.uid);
      const followerRef = doc(db, "users", targetUserId, "followers", user.uid);
      const followingRef = doc(db, "users", user.uid, "following", targetUserId);

      if (isFollowing) {
        // Unfollow
        await deleteDoc(followerRef);
        await deleteDoc(followingRef);
        
        await updateDoc(targetUserRef, {
          followersCount: increment(-1)
        });
        await updateDoc(currentUserRef, {
          followingCount: increment(-1)
        });
        
        setIsFollowing(false);
        if (onFollowChange) onFollowChange(-1);
      } else {
        // Follow
        await setDoc(followerRef, {
          id: user.uid,
          displayName: user.displayName,
          photoURL: user.photoURL,
          bio: user.bio || "", // Store bio for list display
          followedAt: serverTimestamp()
        });
        
        await setDoc(followingRef, {
          id: targetUserId,
          // We need target user data here. Ideally passed as props or fetched.
          // For now, let's assume we might need to fetch it if not passed, but let's rely on what we have or fetch.
          // To keep it simple, we'll just store the ID and fetch details when listing, OR we fetch target user details now.
          followedAt: serverTimestamp()
        });
        
        // We really should store target user details in 'following' for the list to work without N+1 reads.
        // Let's fetch target user data quickly if we don't have it, or just store ID.
        // Better: The UserListModal can fetch data for each ID, or we store denormalized data.
        // Let's store denormalized data. We need target user details.
        // Since we are in UserProfile or PostView, we might have it.
        // For now, let's just store the ID and let the list component handle fetching or store basic info if available.
        // Actually, let's fetch the target user data to store it correctly.
        const targetUserSnap = await getDoc(targetUserRef);
        const targetUserData = targetUserSnap.data();
        
        await setDoc(followingRef, {
            id: targetUserId,
            displayName: targetUserData.displayName,
            photoURL: targetUserData.photoURL,
            bio: targetUserData.bio || "",
            followedAt: serverTimestamp()
        });

        await updateDoc(targetUserRef, {
          followersCount: increment(1)
        });
        await updateDoc(currentUserRef, {
          followingCount: increment(1)
        });

        setIsFollowing(true);
        if (onFollowChange) onFollowChange(1);
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
      alert("Failed to update follow status");
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.uid === targetUserId) return null;
  if (checkingStatus) return null;

  return (
    <button
      onClick={handleFollow}
      disabled={loading}
      className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors ${
        isFollowing
          ? "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200"
          : "bg-indigo-600 text-white hover:bg-indigo-700"
      }`}
    >
      {loading ? (
        <Loader2 size={18} className="animate-spin" />
      ) : isFollowing ? (
        <>
          <UserCheck size={18} />
          Following
        </>
      ) : (
        <>
          <UserPlus size={18} />
          Follow
        </>
      )}
    </button>
  );
};

export default FollowButton;
