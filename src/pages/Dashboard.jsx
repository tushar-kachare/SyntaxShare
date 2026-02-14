import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { collection, query, where, orderBy, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../hooks/useAuth";
import { format } from "date-fns";
import { Edit2, Trash2, Eye, FileText, AlertTriangle, X } from "lucide-react";

const DeleteModal = ({ isOpen, onClose, onConfirm, title }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
            <AlertTriangle size={24} />
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Post?</h3>
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete <span className="font-semibold text-gray-900">"{title}"</span>? This action cannot be undone.
        </p>
        
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Trash2 size={18} />
            Delete Post
          </button>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("published"); // published, drafts
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, postId: null, postTitle: "" });

  useEffect(() => {
    const fetchUserPosts = async () => {
      if (!user) return;
      
      try {
        const q = query(
          collection(db, "posts"),
          where("authorId", "==", user.uid),
          orderBy("createdAt", "desc")
        );
        
        const snapshot = await getDocs(q);
        setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching user posts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserPosts();
  }, [user]);

  const confirmDelete = (post) => {
    setDeleteModal({ isOpen: true, postId: post.id, postTitle: post.title || "Untitled" });
  };

  const handleDelete = async () => {
    const { postId } = deleteModal;
    if (!postId) return;

    try {
      await deleteDoc(doc(db, "posts", postId));
      setPosts(posts.filter(post => post.id !== postId));
      setDeleteModal({ isOpen: false, postId: null, postTitle: "" });
    } catch (error) {
      console.error("Error deleting post:", error);
      alert("Failed to delete post");
    }
  };

  const filteredPosts = posts.filter(post => post.status === activeTab);

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto relative">
      <DeleteModal 
        isOpen={deleteModal.isOpen} 
        onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
        onConfirm={handleDelete}
        title={deleteModal.postTitle}
      />

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <Link 
          to="/create" 
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
        >
          Create New Post
        </Link>
      </div>

      <div className="flex gap-6 border-b border-gray-200 mb-8">
        <button
          onClick={() => setActiveTab("published")}
          className={`pb-4 px-2 font-medium transition-colors relative ${
            activeTab === "published" ? "text-indigo-600" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Published
          {activeTab === "published" && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full"></div>
          )}
        </button>
        <button
          onClick={() => setActiveTab("draft")}
          className={`pb-4 px-2 font-medium transition-colors relative ${
            activeTab === "draft" ? "text-indigo-600" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Drafts
          {activeTab === "draft" && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full"></div>
          )}
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500">No {activeTab} posts found.</p>
            </div>
          ) : (
            filteredPosts.map(post => (
              <div key={post.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between group hover:border-indigo-200 transition-colors">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{post.title || "Untitled"}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>{format(new Date(post.createdAt.seconds * 1000), 'MMM d, yyyy')}</span>
                    {post.status === 'published' && (
                      <>
                        <span>•</span>
                        <span>{post.claps || 0} claps</span>
                        <span>•</span>
                        <span>{post.commentCount || 0} comments</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {post.status === 'published' && (
                    <Link
                      to={`/post/${post.slug}`}
                      className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="View"
                    >
                      <Eye size={20} />
                    </Link>
                  )}
                  <Link
                    to={`/edit/${post.id}`}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit2 size={20} />
                  </Link>
                  <button
                    onClick={() => confirmDelete(post)}
                    className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
