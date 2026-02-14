import { useAuth } from "../hooks/useAuth";
import { Code2, Share2, Zap, Users, ArrowRight } from "lucide-react";

const Landing = () => {
  const { loginWithGoogle } = useAuth();

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50 opacity-70" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 lg:pt-32">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-700 font-medium text-sm mb-8 border border-indigo-100">
              <Zap size={16} className="fill-indigo-700" />
              <span>The fastest way to share your code</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-gray-900 mb-8 leading-tight">
              Elevate Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                Engineering Voice
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              The platform designed for developers to share knowledge, spark discussions, and build their professional identity. Write in Markdown, connect with peers, and grow.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={loginWithGoogle}
                className="px-8 py-4 bg-indigo-600 text-white rounded-xl text-lg font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center gap-2 group"
              >
                Start Writing Now
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-8 py-4 bg-white text-gray-700 border border-gray-200 rounded-xl text-lg font-bold hover:bg-gray-50 transition-all">
                Explore Articles
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="py-24 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-indigo-100 transition-colors">
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 mb-6">
                <Code2 size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Markdown Native</h3>
              <p className="text-gray-600 leading-relaxed">
                Write exactly how you code. First-class support for Markdown, code blocks, and syntax highlighting.
              </p>
            </div>
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-indigo-100 transition-colors">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-6">
                <Users size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Community Driven</h3>
              <p className="text-gray-600 leading-relaxed">
                Connect with other developers through threaded comments, reactions, and follower networks.
              </p>
            </div>
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-indigo-100 transition-colors">
              <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center text-teal-600 mb-6">
                <Share2 size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Share Anywhere</h3>
              <p className="text-gray-600 leading-relaxed">
                Your content looks great on any device. Share your insights easily and build your personal brand.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto py-8 border-t border-gray-100 text-center text-gray-500 text-sm">
        <p>© {new Date().getFullYear()} Blogg. Built for developers.</p>
      </div>
    </div>
  );
};

export default Landing;
