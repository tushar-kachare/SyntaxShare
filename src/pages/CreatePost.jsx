import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useAuth } from "../hooks/useAuth";
import { db } from "../lib/firebase";
import { collection, addDoc, updateDoc, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { Image, Eye, Edit3, Save, Send } from "lucide-react";

const CreatePost = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [title, setTitle] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [viewMode, setViewMode] = useState("edit"); // edit, split, preview
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, "posts", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setTitle(data.title);
          setContent(data.content);
          setCoverImage(data.coverImage || "");
          setTags(data.tags.join(", "));
        }
      } catch (error) {
        console.error("Error fetching post:", error);
      }
    };
    fetchPost();
  }, [id]);

  // Generate slug from title
  const generateSlug = (text) => {
    return text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w\-]+/g, '')
      .replace(/\-\-+/g, '-') + '-' + Date.now().toString().slice(-6);
  };

  const handleSave = async (status) => {
    if (!title || !content) return alert("Title and Content are required");
    if (!user) return alert("You must be logged in");

    setSaving(true);
    try {
      const slug = generateSlug(title);
      const tagsArray = tags.split(",").map(tag => tag.trim()).filter(tag => tag);

      const postData = {
        title,
        coverImage,
        content,
        tags: tagsArray,
        status, // 'draft' or 'published'
        authorId: user.uid,
        authorName: user.displayName,
        authorPhoto: user.photoURL,
        updatedAt: serverTimestamp(),
      };

      // Only add creation fields for new posts
      if (!id) {
        postData.slug = slug;
        postData.createdAt = serverTimestamp();
        postData.claps = 0;
        postData.commentCount = 0;
      }

      if (id) {
        const postRef = doc(db, "posts", id);
        await updateDoc(postRef, postData);
      } else {
        await addDoc(collection(db, "posts"), postData);
      }
      
      if (status === 'published') {
        // If editing, we might need to fetch the slug again if we didn't update it, 
        // but for now let's assume we redirect to dashboard or the post if we have the slug.
        // For simplicity, redirect to dashboard on edit, or try to construct URL.
        navigate('/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error("Error saving post:", error);
      alert("Failed to save post");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <h2 className="text-2xl font-bold mb-4">Sign in to write a post</h2>
        <p className="text-gray-600">You need to be logged in to create content.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-6 sticky top-20 bg-gray-50 z-40 py-4">
        <div className="flex items-center gap-2 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
          <button
            onClick={() => setViewMode("edit")}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              viewMode === "edit" ? "bg-indigo-100 text-indigo-700" : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Edit3 size={16} className="inline mr-1.5" /> Edit
          </button>
          <button
            onClick={() => setViewMode("split")}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors hidden md:block ${
              viewMode === "split" ? "bg-indigo-100 text-indigo-700" : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <span className="inline-block rotate-90 mr-1.5">||</span> Split
          </button>
          <button
            onClick={() => setViewMode("preview")}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              viewMode === "preview" ? "bg-indigo-100 text-indigo-700" : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Eye size={16} className="inline mr-1.5" /> Preview
          </button>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => handleSave('draft')}
            disabled={saving}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium flex items-center gap-2"
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Draft"}
          </button>
          <button
            onClick={() => handleSave('published')}
            disabled={saving}
            className="px-4 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 font-medium flex items-center gap-2 shadow-sm"
          >
            <Send size={18} />
            {saving ? "Publishing..." : "Publish"}
          </button>
        </div>
      </div>

      <div className={`grid gap-6 h-[calc(100vh-200px)] ${viewMode === 'split' ? 'grid-cols-2' : 'grid-cols-1'}`}>
        
        {/* Editor Side */}
        <div className={`flex flex-col gap-4 ${viewMode === 'preview' ? 'hidden' : 'block'}`}>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <input
              type="text"
              placeholder="Post Title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-2xl md:text-4xl font-extrabold placeholder-gray-300 border-none focus:ring-0 p-0 mb-4"
            />
            
            <div className="flex gap-4 mb-4">
              <div className="flex-1 relative">
                <Image className="absolute left-3 top-2.5 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Cover Image URL..."
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full pl-10 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Tags (comma separated)..."
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <textarea
              placeholder="Write your story here... (Markdown supported)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-[calc(100vh-400px)] resize-none border-none focus:ring-0 p-0 text-lg leading-relaxed text-gray-800 font-mono bg-transparent"
            />
          </div>
        </div>

        {/* Preview Side */}
        <div className={`overflow-y-auto bg-white p-8 rounded-xl border border-gray-200 shadow-sm prose prose-lg max-w-none prose-indigo ${viewMode === 'edit' ? 'hidden' : 'block'}`}>
          {coverImage && (
            <img src={coverImage} alt="Cover" className="w-full h-64 object-cover rounded-lg mb-8" />
          )}
          <h1 className="text-4xl font-extrabold mb-4">{title || "Untitled Post"}</h1>
          <div className="flex gap-2 mb-8">
            {tags.split(",").map((tag, i) => tag.trim() && (
              <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm font-medium">#{tag.trim()}</span>
            ))}
          </div>
          {useMemo(() => (
            <ReactMarkdown
              components={{
                code({node, inline, className, children, ...props}) {
                  const match = /language-(\w+)/.exec(className || '')
                  return !inline && match ? (
                    <SyntaxHighlighter
                      {...props}
                      style={atomDark}
                      language={match[1]}
                      PreTag="div"
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code {...props} className={className}>
                      {children}
                    </code>
                  )
                }
              }}
            >
              {content || "*Nothing to preview yet...*"}
            </ReactMarkdown>
          ), [content])}
        </div>

      </div>
    </div>
  );
};

export default CreatePost;
