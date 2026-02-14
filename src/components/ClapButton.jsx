import { useState, useEffect } from "react";
import { doc, updateDoc, increment, getDoc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import { Heart } from "lucide-react";

const ClapButton = ({ postId, initialClaps }) => {
  const { user } = useAuth();
  const [claps, setClaps] = useState(initialClaps || 0);
  const [hasClapped, setHasClapped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const checkUserClap = async () => {
      if (!user) return;
      const clapRef = doc(db, "posts", postId, "claps", user.uid);
      const clapSnap = await getDoc(clapRef);
      if (clapSnap.exists()) {
        setHasClapped(true);
      }
    };
    checkUserClap();
  }, [postId, user]);

  const handleClap = async () => {
    if (!user) return alert("Please log in to clap");
    if (loading) return;

    setLoading(true);
    setAnimating(true);
    setTimeout(() => setAnimating(false), 300);

    try {
      const clapRef = doc(db, "posts", postId, "claps", user.uid);
      const postRef = doc(db, "posts", postId);

      if (hasClapped) {
        // Remove clap
        await deleteDoc(clapRef);
        await updateDoc(postRef, {
          claps: increment(-1)
        });
        setClaps(prev => Math.max(0, prev - 1));
        setHasClapped(false);
      } else {
        // Add clap
        await setDoc(clapRef, {
          uid: user.uid,
          createdAt: new Date()
        });
        await updateDoc(postRef, {
          claps: increment(1)
        });
        setClaps(prev => prev + 1);
        setHasClapped(true);
      }
    } catch (error) {
      console.error("Error updating clap:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClap}
      disabled={loading}
      className={`group flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
        hasClapped ? "bg-red-50 text-red-600" : "bg-gray-50 hover:bg-red-50 text-gray-600"
      } ${animating ? "scale-110" : ""}`}
    >
      <Heart 
        className={`transition-colors ${
          hasClapped ? "fill-red-600 text-red-600" : "text-gray-600 group-hover:text-red-600"
        }`} 
        size={24} 
      />
      <span className={`font-medium ${hasClapped ? "text-red-700" : "text-gray-700 group-hover:text-red-700"}`}>
        {claps}
      </span>
    </button>
  );
};

export default ClapButton;
