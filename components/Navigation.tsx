import React from 'react';
import { LayoutDashboard, Stethoscope, Sprout, Map } from 'lucide-react';
import { View } from '../types';

interface NavigationProps {
  currentView: View;
  onNavigate: (view: View) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate }) => {
  const navItems = [
    { view: View.DASHBOARD, label: 'Home', icon: LayoutDashboard },
    { view: View.DOCTOR, label: 'Crop Doctor', icon: Stethoscope },
    { view: View.GUIDE, label: 'Assistant', icon: Sprout },
    { view: View.LAND, label: 'Land', icon: Map },
  ];

  return (
    <>
      {/* Mobile Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 p-2 md:hidden z-50">
        <div className="flex justify-around items-center">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                currentView === item.view
                  ? 'text-green-700 bg-green-50'
                  : 'text-stone-500 hover:bg-stone-50'
              }`}
            >
              <item.icon size={24} />
              <span className="text-xs mt-1 font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-white border-r border-stone-200 h-screen fixed left-0 top-0">
        <div className="p-6 border-b border-stone-100">
          <h1 className="text-2xl font-bold text-green-800 flex items-center gap-2">
            <Sprout className="text-green-600" />
            AgriVision
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all ${
                currentView === item.view
                  ? 'bg-green-600 text-white shadow-md'
                  : 'text-stone-600 hover:bg-stone-50'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-stone-100">
          <p className="text-xs text-stone-400">v1.0.0 • Gemini Powered</p>
        </div>
      </div>
    </>
  );
};

export default Navigation;