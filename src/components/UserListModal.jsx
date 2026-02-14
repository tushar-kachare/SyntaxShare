import { X } from "lucide-react";
import { Link } from "react-router-dom";

const UserListModal = ({ isOpen, onClose, title, users }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-4">
          <h3 className="text-xl font-bold text-gray-900">{title}</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="overflow-y-auto flex-1 space-y-4">
          {users.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No users found.</p>
          ) : (
            users.map(user => (
              <Link 
                key={user.id} 
                to={`/user/${user.id}`}
                onClick={onClose}
                className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <img 
                  src={user.photoURL || "https://via.placeholder.com/150"} 
                  alt={user.displayName} 
                  className="w-10 h-10 rounded-full border border-gray-200 object-cover"
                />
                <div>
                  <p className="font-medium text-gray-900">{user.displayName}</p>
                  {user.bio && (
                    <p className="text-xs text-gray-500 line-clamp-1">{user.bio}</p>
                  )}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default UserListModal;
