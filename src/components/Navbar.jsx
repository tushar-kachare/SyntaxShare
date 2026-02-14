import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { PenSquare, LogOut, User, Bookmark, Menu, X, LayoutDashboard } from "lucide-react";

const Navbar = () => {
  const { user, loginWithGoogle, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      setIsMenuOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Failed to logout", error);
    }
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-1.5 text-2xl font-bold tracking-tight text-gray-900 group">
          <img 
            src="/SyntaxShare.png" 
            alt="SyntaxShare Logo" 
            className="h-10 w-auto object-contain group-hover:scale-105 transition-transform" 
          />
          <span>SyntaxShare<span className="text-indigo-600">.</span></span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <>
              <Link 
                to="/create" 
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-medium"
              >
                <PenSquare size={18} />
                Write
              </Link>
              <Link to="/bookmarks" className="text-gray-600 hover:text-gray-900" title="Reading List">
                <Bookmark size={20} />
              </Link>
              <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">
                Dashboard
              </Link>
              <div className="flex items-center gap-3 ml-2 pl-2 border-l border-gray-200">
                <Link to="/profile" title="Edit Profile">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt={user.displayName} 
                      className="w-8 h-8 rounded-full border border-gray-200 hover:border-indigo-600 transition-colors"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 border border-indigo-200 hover:border-indigo-600 transition-colors">
                      <User size={18} />
                    </div>
                  )}
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </>
          ) : (
            <button 
              onClick={loginWithGoogle}
              className="px-5 py-2.5 rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition-colors font-medium cursor-pointer"
            >
              Log in
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden p-2 text-gray-600 hover:text-gray-900"
          onClick={toggleMenu}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white absolute w-full shadow-lg">
          <div className="p-4 space-y-4 flex flex-col">
            {user ? (
              <>
                <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt={user.displayName} 
                      className="w-10 h-10 rounded-full border border-gray-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                      <User size={20} />
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-gray-900">{user.displayName}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                </div>
                
                <Link 
                  to="/create" 
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-3 rounded-lg bg-indigo-50 text-indigo-700 font-medium"
                >
                  <PenSquare size={18} />
                  Write a Story
                </Link>
                
                <Link 
                  to="/bookmarks" 
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg"
                >
                  <Bookmark size={20} />
                  Reading List
                </Link>
                
                <Link 
                  to="/dashboard" 
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg"
                >
                  <LayoutDashboard size={20} />
                  Dashboard
                </Link>

                <Link 
                  to="/profile" 
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg"
                >
                  <User size={20} />
                  Profile
                </Link>

                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg w-full text-left"
                >
                  <LogOut size={20} />
                  Logout
                </button>
              </>
            ) : (
              <button 
                onClick={() => {
                  loginWithGoogle();
                  setIsMenuOpen(false);
                }}
                className="w-full px-5 py-3 rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition-colors font-medium text-center"
              >
                Log in
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
