import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc, collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import PostCard from "../components/PostCard";
import { User, Calendar } from "lucide-react";
import { format } from "date-fns";
import FollowButton from "../components/FollowButton";
import UserListModal from "../components/UserListModal";

const UserProfile = () => {
  const { userId } = useParams();
  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState("followers"); // followers, following
  const [modalUsers, setModalUsers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch User Data
        const userRef = doc(db, "users", userId);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const data = userSnap.data();
          setProfileUser(data);
          setFollowersCount(data.followersCount || 0);
          setFollowingCount(data.followingCount || 0);
        }

        // Fetch User's Published Posts
        const postsQuery = query(
          collection(db, "posts"),
          where("authorId", "==", userId),
          where("status", "==", "published"),
          orderBy("createdAt", "desc")
        );
        
        const postsSnap = await getDocs(postsQuery);
        setPosts(postsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching profile data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchData();
    }
  }, [userId]);

  const openModal = async (type) => {
    setModalType(type);
    setModalOpen(true);
    setModalUsers([]); // Clear previous list

    try {
      const colRef = collection(db, "users", userId, type);
      const snap = await getDocs(colRef);
      const users = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setModalUsers(users);
    } catch (error) {
      console.error(`Error fetching ${type}:`, error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto animate-pulse">
        <div className="h-32 bg-gray-200 rounded-xl mb-8"></div>
        <div className="space-y-4">
          <div className="h-48 bg-gray-200 rounded-xl"></div>
          <div className="h-48 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-gray-900">User not found</h1>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <UserListModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        title={modalType === "followers" ? "Followers" : "Following"} 
        users={modalUsers} 
      />

      {/* Profile Header */}
      <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm mb-8 text-center">
        <img 
          src={profileUser.photoURL || "https://via.placeholder.com/150"} 
          alt={profileUser.displayName} 
          className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-gray-50 object-cover"
        />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{profileUser.displayName}</h1>
        {profileUser.bio && (
          <p className="text-gray-600 max-w-lg mx-auto mb-4">{profileUser.bio}</p>
        )}
        
        <div className="flex items-center justify-center gap-8 mb-6">
          <button onClick={() => openModal("followers")} className="text-center hover:opacity-75 transition-opacity cursor-pointer">
            <span className="block text-2xl font-bold text-gray-900">{followersCount}</span>
            <span className="text-sm text-gray-500">Followers</span>
          </button>
          <button onClick={() => openModal("following")} className="text-center hover:opacity-75 transition-opacity cursor-pointer">
            <span className="block text-2xl font-bold text-gray-900">{followingCount}</span>
            <span className="text-sm text-gray-500">Following</span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-4">
          <FollowButton 
            targetUserId={userId} 
            onFollowChange={(change) => setFollowersCount(prev => prev + change)} 
          />
        </div>

        <div className="flex items-center justify-center gap-4 text-sm text-gray-500 mt-6 pt-6 border-t border-gray-100">
          <div className="flex items-center gap-1">
            <Calendar size={16} />
            <span>Joined {profileUser.createdAt?.seconds ? format(new Date(profileUser.createdAt.seconds * 1000), 'MMMM yyyy') : 'Recently'}</span>
          </div>
        </div>
      </div>

      {/* User's Posts */}
      <h2 className="text-xl font-bold text-gray-900 mb-6">Published Posts ({posts.length})</h2>
      
      <div className="space-y-6">
        {posts.length > 0 ? (
          posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <p className="text-gray-500">No posts published yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
