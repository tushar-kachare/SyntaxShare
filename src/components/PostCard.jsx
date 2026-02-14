import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { MessageCircle, Heart } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import BookmarkButton from "./BookmarkButton";

const PostCard = ({ post }) => {
  const [authorPhoto, setAuthorPhoto] = useState(post.authorPhoto);

  useEffect(() => {
    const fetchAuthorData = async () => {
      if (!post.authorId) return;
      try {
        const userRef = doc(db, "users", post.authorId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data();
          if (userData.photoURL) {
            setAuthorPhoto(userData.photoURL);
          }
        }
      } catch (error) {
        console.error("Error fetching author data:", error);
      }
    };

    fetchAuthorData();
  }, [post.authorId]);

  return (
    <div className="bg-white p-4 md:p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow mb-6">
      {post.coverImage && (
        <Link to={`/post/${post.slug}`}>
          <img 
            src={post.coverImage} 
            alt={post.title} 
            className="w-full h-48 object-cover rounded-lg mb-4 hover:opacity-90 transition-opacity"
          />
        </Link>
      )}
      
      <div className="flex items-center gap-2 mb-3">
        <Link to={`/user/${post.authorId}`}>
          <img 
            src={authorPhoto} 
            alt={post.authorName} 
            className="w-8 h-8 rounded-full border border-gray-200 hover:opacity-80 transition-opacity"
          />
        </Link>
        <div>
          <Link to={`/user/${post.authorId}`} className="text-sm font-medium text-gray-900 hover:underline">
            {post.authorName}
          </Link>
          <p className="text-xs text-gray-500">
            {post.createdAt?.seconds ? format(new Date(post.createdAt.seconds * 1000), 'MMM d, yyyy') : 'Just now'}
          </p>
        </div>
      </div>

      <Link to={`/post/${post.slug}`}>
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 hover:text-indigo-600 transition-colors">
          {post.title}
        </h2>
      </Link>

      <p className="text-gray-600 mb-4 line-clamp-3">
        {post.content.replace(/[#*`]/g, '')}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {post.tags.map((tag, i) => (
            <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
              #{tag}
            </span>
          ))}
        </div>
        
        <div className="flex items-center gap-4 text-gray-500 text-sm">
          <div className="flex items-center gap-1">
            <Heart size={16} />
            <span>{post.claps || 0}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle size={16} />
            <span>{post.commentCount || 0}</span>
          </div>
          <BookmarkButton postId={post.id} postData={post} />
        </div>
      </div>
    </div>
  );
};

export default PostCard;
