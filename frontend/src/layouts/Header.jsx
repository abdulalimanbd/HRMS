import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, User, Bell } from 'lucide-react';

const Header = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6 sticky top-0 z-10">
      {/* বাম পাশ (টাইটেল বা ব্রেডক্রাম্ব হতে পারে) */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700">Overview</h2>
      </div>

      {/* ডান পাশ (প্রোফাইল ও অ্যাকশন) */}
      <div className="flex items-center gap-4">
        {/* নোটিফিকেশন আইকন */}
        <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition">
          <Bell size={20} />
        </button>

        <div className="h-8 w-[1px] bg-gray-300 mx-1"></div>

        {/* ইউজার ইনফো */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-gray-800">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-xs text-gray-500 uppercase">{user?.role}</p>
          </div>
          
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 border border-blue-200">
            <User size={20} />
          </div>

          {/* লগআউট বাটন */}
          <button 
            onClick={logout}
            className="ml-2 p-2 text-red-500 hover:bg-red-50 rounded-full transition"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;