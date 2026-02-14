import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import PostCard from "../components/PostCard";
import { Bookmark, Loader2 } from "lucide-react";

const Bookmarks = () => {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookmarks = async () => {
      if (!user) return;
      try {
        const bookmarksRef = collection(db, "users", user.uid, "bookmarks");
        const snapshot = await getDocs(bookmarksRef);
        
        // We stored post data in the bookmark document, so we can use it directly.
        // This avoids N+1 reads.
        const fetchedBookmarks = snapshot.docs.map(doc => ({
          id: doc.data().postId, // Use the original post ID
          ...doc.data()
        }));
        
        // Sort by bookmark creation time (newest first) locally since we can't easily query across subcollections with sort without an index
        // Actually we can sort the array.
        fetchedBookmarks.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        
        setBookmarks(fetchedBookmarks);
      } catch (error) {
        console.error("Error fetching bookmarks:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookmarks();
  }, [user]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <h2 className="text-2xl font-bold mb-4">Sign in to view bookmarks</h2>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
          <Bookmark size={24} />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Reading List</h1>
      </div>

      <div className="space-y-6">
        {bookmarks.length > 0 ? (
          bookmarks.map(post => (
            // We need to make sure PostCard can handle the data we stored.
            // PostCard expects: id, title, content (snippet), authorName, authorPhoto, createdAt, tags, claps, commentCount, coverImage, slug
            // Our bookmark doc has: postId, title, slug, authorName, coverImage, createdAt (of bookmark)
            // It's missing: content, authorPhoto, tags, claps, commentCount.
            // We might want to fetch the full post data if we want the full card experience, 
            // OR we update PostCard to handle missing data gracefully,
            // OR we just render a simplified card here.
            // Let's try to render PostCard and see. It might look a bit empty.
            // Better: Let's fetch the real posts.
            // But for now, let's see if we can just link to them.
            // Actually, fetching the real posts is better for data consistency (e.g. if title changed).
            // But we already implemented the "store data" approach in BookmarkButton.
            // Let's stick to the stored data for speed, but maybe we should have stored more info.
            // Let's just use what we have. PostCard might need `authorPhoto` to look good.
            // Let's update BookmarkButton to store `authorPhoto` and `tags` too.
            <PostCard key={post.id} post={post} />
          ))
        ) : (
          <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <Bookmark className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookmarks yet</h3>
            <p className="text-gray-500">Save posts you want to read later.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookmarks;
