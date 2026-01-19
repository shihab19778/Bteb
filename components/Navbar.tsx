
import React from 'react';

interface NavbarProps {
  isAdmin: boolean;
  onToggleRole: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ isAdmin, onToggleRole, onLogout }) => {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>
            <div className="bg-indigo-600 p-2 rounded-lg">
              <i className="fas fa-graduation-cap text-white text-xl"></i>
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              BTEB Result Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={onToggleRole}
              className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors"
            >
              {isAdmin ? "Switch to Student View" : "Admin Panel"}
            </button>
            {isAdmin && (
              <button 
                onClick={onLogout}
                className="bg-slate-100 text-slate-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-200 transition-colors"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
