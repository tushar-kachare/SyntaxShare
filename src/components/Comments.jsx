import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp, increment, doc, updateDoc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import { format } from "date-fns";
import { MessageCircle, Send, Reply, ChevronDown } from "lucide-react";

const CommentItem = ({ comment, replies, onReply, user }) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [showReplies, setShowReplies] = useState(true);
  const [authorPhoto, setAuthorPhoto] = useState(comment.authorPhoto);

  useEffect(() => {
    const fetchAuthorData = async () => {
      if (!comment.authorId) return;
      try {
        const userRef = doc(db, "users", comment.authorId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data();
          if (userData.photoURL) {
            setAuthorPhoto(userData.photoURL);
          }
        }
      } catch (error) {
        console.error("Error fetching comment author data:", error);
      }
    };

    fetchAuthorData();
  }, [comment.authorId]);

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    onReply(comment.id, replyContent);
    setReplyContent("");
    setIsReplying(false);
    setShowReplies(true); // Auto-expand when replying
  };

  return (
    <div className="flex gap-4">
      <Link to={`/user/${comment.authorId}`}>
        <img 
          src={authorPhoto} 
          alt={comment.authorName} 
          className="w-10 h-10 rounded-full border border-gray-200 flex-shrink-0 hover:opacity-80 transition-opacity"
        />
      </Link>
      <div className="flex-1">
        <div className="bg-gray-50 p-4 rounded-xl rounded-tl-none mb-2">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-gray-900">{comment.authorName}</span>
            <span className="text-xs text-gray-500">
              {comment.createdAt?.seconds ? format(new Date(comment.createdAt.seconds * 1000), 'MMM d, yyyy') : 'Just now'}
            </span>
          </div>
          <p className="text-gray-700">{comment.content}</p>
        </div>
        
        <div className="flex items-center gap-4 mb-4">
          {user && (
            <button 
              onClick={() => setIsReplying(!isReplying)}
              className="text-sm text-gray-500 hover:text-indigo-600 font-medium flex items-center gap-1"
            >
              <Reply size={14} /> Reply
            </button>
          )}
          
          {replies && replies.length > 0 && (
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="text-sm text-gray-500 hover:text-indigo-600 font-medium flex items-center gap-1"
            >
              <ChevronDown size={14} className={`transition-transform ${showReplies ? "rotate-180" : ""}`} />
              {showReplies ? "Hide" : "Show"} {replies.length} replies
            </button>
          )}
        </div>

        {isReplying && (
          <form onSubmit={handleReplySubmit} className="mb-6 ml-2">
            <div className="flex gap-3">
              <img 
                src={user.photoURL} 
                alt={user.displayName} 
                className="w-8 h-8 rounded-full border border-gray-200"
              />
              <div className="flex-1">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder={`Reply to ${comment.authorName}...`}
                  className="w-full p-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none h-20 text-sm"
                  autoFocus
                />
                <div className="flex justify-end mt-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsReplying(false)}
                    className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 rounded-md text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!replyContent.trim()}
                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium"
                  >
                    Reply
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {showReplies && replies && replies.length > 0 && (
          <div className="space-y-4 mt-4 pl-4 border-l-2 border-gray-100">
            {replies.map(reply => (
              <CommentItem 
                key={reply.id} 
                comment={reply} 
                replies={reply.replies} 
                onReply={onReply} 
                user={user} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const Comments = ({ postId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    const q = query(
      collection(db, "comments"),
      where("postId", "==", postId),
      orderBy("createdAt", "desc") // This might need adjustment for nested structure ordering
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allComments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setComments(allComments);
    });

    return () => unsubscribe();
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    handleAddComment(null, newComment);
    setNewComment("");
  };

  const handleAddComment = async (parentId, content) => {
    if (!content.trim() || !user) return;

    try {
      await addDoc(collection(db, "comments"), {
        postId,
        parentId: parentId || null,
        content,
        authorId: user.uid,
        authorName: user.displayName,
        authorPhoto: user.photoURL,
        createdAt: serverTimestamp()
      });

      const postRef = doc(db, "posts", postId);
      await updateDoc(postRef, {
        commentCount: increment(1)
      });
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  // Build comment tree
  const commentTree = comments.filter(c => !c.parentId).map(c => {
    const getReplies = (parentId) => {
      return comments
        .filter(reply => reply.parentId === parentId)
        .sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0)) // Oldest replies first
        .map(reply => ({
          ...reply,
          replies: getReplies(reply.id)
        }));
    };
    return {
      ...c,
      replies: getReplies(c.id)
    };
  });

  return (
    <div className="mt-12 pt-8 border-t border-gray-200">
      <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <MessageCircle size={24} />
        Comments ({comments.length})
      </h3>

      {user ? (
        <form onSubmit={handleSubmit} className="mb-10">
          <div className="flex gap-4">
            <img 
              src={user.photoURL} 
              alt={user.displayName} 
              className="w-10 h-10 rounded-full border border-gray-200"
            />
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add to the discussion..."
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none h-24"
              />
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center gap-2"
                >
                  <Send size={16} />
                  Post Comment
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-gray-50 p-6 rounded-xl text-center mb-8">
          <p className="text-gray-600">Log in to join the conversation.</p>
        </div>
      )}

      <div className="space-y-8">
        {commentTree.map((comment) => (
          <CommentItem 
            key={comment.id} 
            comment={comment} 
            replies={comment.replies} 
            onReply={handleAddComment} 
            user={user} 
          />
        ))}
      </div>
    </div>
  );
};

export default Comments;
