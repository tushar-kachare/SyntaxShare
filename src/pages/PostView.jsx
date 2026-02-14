import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { format } from "date-fns";
import ClapButton from "../components/ClapButton";
import Comments from "../components/Comments";
import BookmarkButton from "../components/BookmarkButton";

const PostView = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [author, setAuthor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const q = query(collection(db, "posts"), where("slug", "==", slug));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const postData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
          setPost(postData);

          // Fetch author bio
          if (postData.authorId) {
            const userRef = doc(db, "users", postData.authorId);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
              setAuthor(userSnap.data());
            }
          }
        }
      } catch (error) {
        console.error("Error fetching post:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto animate-pulse">
        <div className="h-96 bg-gray-200 rounded-xl mb-8"></div>
        <div className="h-12 w-3/4 bg-gray-200 rounded mb-4"></div>
        <div className="h-6 w-1/2 bg-gray-200 rounded mb-8"></div>
        <div className="space-y-4">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 w-2/3 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-20">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
        <p className="text-xl text-gray-600">Post not found</p>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto">
      {post.coverImage && (
        <img 
          src={post.coverImage} 
          alt={post.title} 
          className="w-full h-64 md:h-[400px] object-cover rounded-2xl mb-8 shadow-sm"
        />
      )}

      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">
          {post.title}
        </h1>

        <div className="flex items-center justify-between mb-8 pb-8 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <Link to={`/user/${post.authorId}`}>
              <img 
                src={author?.photoURL || post.authorPhoto} 
                alt={post.authorName} 
                className="w-12 h-12 rounded-full border border-gray-200 hover:opacity-80 transition-opacity"
              />
            </Link>
            <div>
              <Link to={`/user/${post.authorId}`} className="font-bold text-gray-900 hover:underline">
                {post.authorName}
              </Link>
              <p className="text-sm text-gray-500">
                {post.createdAt?.seconds ? format(new Date(post.createdAt.seconds * 1000), 'MMM d, yyyy') : 'Just now'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <ClapButton postId={post.id} initialClaps={post.claps} />
            <BookmarkButton postId={post.id} postData={post} />
          </div>
        </div>

        <div className="prose prose-lg prose-indigo max-w-none mb-12">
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
            {post.content}
          </ReactMarkdown>
        </div>

        <div className="flex gap-2 mb-12">
          {post.tags.map((tag, i) => (
            <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors">
              #{tag}
            </span>
          ))}
        </div>

        {author && (
          <div className="bg-gray-50 p-8 rounded-2xl mb-12 flex items-center gap-6">
            <Link to={`/user/${post.authorId}`}>
              <img 
                src={author.photoURL} 
                alt={author.displayName} 
                className="w-20 h-20 rounded-full border-2 border-white shadow-sm hover:opacity-90 transition-opacity"
              />
            </Link>
            <div>
              <Link to={`/user/${post.authorId}`} className="text-xl font-bold text-gray-900 mb-2 hover:underline">
                Written by {author.displayName}
              </Link>
              <p className="text-gray-600">{author.bio || "A passionate developer sharing knowledge."}</p>
            </div>
          </div>
        )}

        <Comments postId={post.id} />
      </div>
    </article>
  );
};

export default PostView;
