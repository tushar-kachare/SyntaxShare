import { useState, useEffect } from "react";
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import { Bookmark } from "lucide-react";
import { useToast } from "../context/ToastContext";

const BookmarkButton = ({ postId, postData }) => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkBookmarkStatus = async () => {
      if (!user || !postId) return;
      try {
        const bookmarkRef = doc(db, "users", user.uid, "bookmarks", postId);
        const docSnap = await getDoc(bookmarkRef);
        setIsBookmarked(docSnap.exists());
      } catch (error) {
        console.error("Error checking bookmark:", error);
      }
    };
    checkBookmarkStatus();
  }, [user, postId]);

  const handleBookmark = async (e) => {
    e.preventDefault(); // Prevent link navigation if inside a link
    e.stopPropagation(); // Prevent event bubbling

    if (!user) {
      addToast("Please login to bookmark posts", "info");
      return;
    }
    if (loading) return;

    setLoading(true);
    try {
      const bookmarkRef = doc(db, "users", user.uid, "bookmarks", postId);

      if (isBookmarked) {
        await deleteDoc(bookmarkRef);
        setIsBookmarked(false);
        addToast("Removed from bookmarks", "success");
      } else {
        await setDoc(bookmarkRef, {
          postId,
          title: postData?.title || "",
          slug: postData?.slug || "",
          authorName: postData?.authorName || "",
          authorPhoto: postData?.authorPhoto || "",
          coverImage: postData?.coverImage || "",
          content: postData?.content || "", // PostCard truncates this
          tags: postData?.tags || [],
          claps: postData?.claps || 0,
          commentCount: postData?.commentCount || 0,
          createdAt: serverTimestamp() // Bookmark time
        });
        setIsBookmarked(true);
        addToast("Saved to bookmarks", "success");
      }
    } catch (error) {
      console.error("Error toggling bookmark:", error);
      addToast("Failed to update bookmark", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <button
      onClick={handleBookmark}
      disabled={loading}
      className={`p-2 rounded-full transition-colors ${
        isBookmarked
          ? "text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
          : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
      }`}
      title={isBookmarked ? "Remove from bookmarks" : "Save for later"}
    >
      <Bookmark size={20} fill={isBookmarked ? "currentColor" : "none"} />
    </button>
  );
};

export default BookmarkButton;
