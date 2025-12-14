import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const MainLayout = () => {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* বাম পাশে সাইডবার */}
      <Sidebar />

      {/* ডান পাশে মূল কন্টেন্ট এরিয়া */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* উপরে হেডার */}
        <Header />

        {/* মাঝখানে পেজের কন্টেন্ট (স্ক্রল করা যাবে) */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
          <Outlet /> {/* এখানে ড্যাশবোর্ড বা অন্যান্য পেজ লোড হবে */}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;