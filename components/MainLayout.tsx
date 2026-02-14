import React from 'react';
// Fix: Changed to a namespace import to address module resolution issues with 'react-router-dom'.
import * as ReactRouterDOM from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

const MainLayout: React.FC = () => {
  return (
    <div className="flex h-screen bg-primary-50 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-primary-50">
          <div className="container mx-auto px-6 py-8">
            <ReactRouterDOM.Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
