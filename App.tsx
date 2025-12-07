import React, { useState } from 'react';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import CropDoctor from './components/CropDoctor';
import CropGuide from './components/CropGuide';
import LandAnalysis from './components/LandAnalysis';
import { View, NavigationContext } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [viewData, setViewData] = useState<NavigationContext | null>(null);

  const handleNavigate = (view: View, data?: any) => {
    setCurrentView(view);
    if (data) {
      setViewData(data);
    } else {
      setViewData(null); // Clear data if none provided
    }
  };

  const renderView = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return <Dashboard onNavigate={handleNavigate} />;
      case View.DOCTOR:
        return <CropDoctor onNavigate={handleNavigate} />;
      case View.GUIDE:
        return <CropGuide initialData={viewData} />;
      case View.LAND:
        return <LandAnalysis />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900 flex">
      <Navigation currentView={currentView} onNavigate={handleNavigate} />
      
      <main className="flex-1 md:ml-64 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {renderView()}
      </main>
    </div>
  );
};

export default App;