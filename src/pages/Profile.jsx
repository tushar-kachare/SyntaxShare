import { useState, useEffect } from "react";
import { doc, getDoc, updateDoc, collection, getDocs } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { db, auth } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import { User, Camera, Save, Loader2 } from "lucide-react";
import UserListModal from "../components/UserListModal";

const Profile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [displayName, setDisplayName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [bio, setBio] = useState("");

  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState("followers"); // followers, following
  const [modalUsers, setModalUsers] = useState([]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;
      try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const data = userSnap.data();
          setDisplayName(data.displayName || user.displayName || "");
          setPhotoURL(data.photoURL || user.photoURL || "");
          setBio(data.bio || "");
          setFollowersCount(data.followersCount || 0);
          setFollowingCount(data.followingCount || 0);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    try {
      // Update Firestore
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        displayName,
        photoURL,
        bio
      });

      // Update Firebase Auth Profile (for immediate UI updates in Navbar etc)
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: displayName,
          photoURL: photoURL
        });
      }

      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const openModal = async (type) => {
    setModalType(type);
    setModalOpen(true);
    setModalUsers([]); // Clear previous list

    try {
      const colRef = collection(db, "users", user.uid, type);
      const snap = await getDocs(colRef);
      const users = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setModalUsers(users);
    } catch (error) {
      console.error(`Error fetching ${type}:`, error);
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <UserListModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        title={modalType === "followers" ? "Followers" : "Following"} 
        users={modalUsers} 
      />

      <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Profile</h1>

      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-col items-center mb-8">
          <img 
            src={photoURL || "https://via.placeholder.com/150"} 
            alt="Profile Preview" 
            className="w-32 h-32 rounded-full object-cover border-4 border-gray-100 mb-4"
          />
          
          <div className="flex items-center justify-center gap-8 mb-6">
            <button onClick={() => openModal("followers")} className="text-center hover:opacity-75 transition-opacity">
              <span className="block text-2xl font-bold text-gray-900">{followersCount}</span>
              <span className="text-sm text-gray-500">Followers</span>
            </button>
            <button onClick={() => openModal("following")} className="text-center hover:opacity-75 transition-opacity">
              <span className="block text-2xl font-bold text-gray-900">{followingCount}</span>
              <span className="text-sm text-gray-500">Following</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Display Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 text-gray-400" size={20} />
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full pl-10 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="John Doe"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture URL
            </label>
            <div className="relative">
              <Camera className="absolute left-3 top-2.5 text-gray-400" size={20} />
              <input
                type="text"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                className="w-full pl-10 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="https://example.com/avatar.jpg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
              placeholder="Tell us about yourself..."
            />
            <p className="text-xs text-gray-500 mt-1 text-right">{bio.length}/160 characters</p>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium flex items-center gap-2 transition-colors"
            >
              {saving ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
