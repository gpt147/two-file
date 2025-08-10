import React, { useState, useEffect } from 'react';
import { Navigation } from '@/components/ui/navigation';
import { VirtualAssistant } from '@/components/3d/VirtualAssistant';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { AIChat } from '@/components/chat/AIChat';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Brain, Sparkles } from 'lucide-react';

const Index = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isAIActive, setIsAIActive] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    // Hide welcome animation after 3 seconds
    const timer = setTimeout(() => setShowWelcome(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const renderView = () => {
    switch (currentView) {
      case 'chat':
        return <AIChat />;
      case 'search':
        return <SearchView />;
      case 'community':
        return <CommunityView />;
      case 'profile':
        return <ProfileView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background circuit-pattern">
      {/* Welcome Animation Overlay */}
      {showWelcome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm animate-fade-in-up">
          <div className="text-center space-y-6">
            <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center animate-pulse-glow">
              <Brain className="w-16 h-16 text-primary-foreground" />
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                SOPIAI
              </h1>
              <p className="text-xl text-muted-foreground">Student AI Assistant</p>
              <div className="flex items-center justify-center space-x-2 text-sm text-primary">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>Initializing AI Systems...</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex">
        <Navigation currentView={currentView} onViewChange={setCurrentView} />
        
        <main className="flex-1 lg:ml-0">
          <div className="max-w-7xl mx-auto p-4 lg:p-8">
            {/* 3D Assistant Section */}
            <div className="lg:hidden mb-8">
              <Card className="p-6 hologram-border text-center">
                <VirtualAssistant isActive={isAIActive} />
                <div className="mt-4 space-y-2">
                  <h3 className="font-semibold text-foreground">Your AI Assistant</h3>
                  <Button 
                    onClick={() => setIsAIActive(!isAIActive)}
                    variant={isAIActive ? "default" : "outline"}
                    className={isAIActive ? "neon-glow" : "hologram-border"}
                  >
                    {isAIActive ? "AI Active" : "Activate AI"}
                  </Button>
                </div>
              </Card>
            </div>

            <div className="flex gap-8">
              {/* Main Content */}
              <div className="flex-1">
                {renderView()}
              </div>

              {/* 3D Assistant Sidebar - Desktop Only */}
              <div className="hidden lg:block w-80">
                <Card className="sticky top-8 p-6 hologram-border">
                  <div className="text-center space-y-4">
                    <h3 className="text-lg font-semibold text-foreground">Your AI Assistant</h3>
                    <VirtualAssistant isActive={isAIActive} />
                    <Button 
                      onClick={() => setIsAIActive(!isAIActive)}
                      variant={isAIActive ? "default" : "outline"}
                      className={`w-full ${isAIActive ? "neon-glow" : "hologram-border"}`}
                    >
                      {isAIActive ? "AI Active" : "Activate AI"}
                    </Button>
                    <div className="pt-4 border-t border-border">
                      <p className="text-xs text-muted-foreground">
                        AI Status: {isAIActive ? "Ready to assist" : "Standby mode"}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

// Placeholder components for other views
const SearchView = () => (
  <Card className="p-8 hologram-border text-center">
    <h2 className="text-2xl font-bold text-primary mb-4">Smart Search</h2>
    <p className="text-muted-foreground">Advanced AI-powered search functionality coming soon...</p>
  </Card>
);

const CommunityView = () => (
  <Card className="p-8 hologram-border text-center">
    <h2 className="text-2xl font-bold text-primary mb-4">Community</h2>
    <p className="text-muted-foreground">Connect with students and experts - feature in development...</p>
  </Card>
);

const ProfileView = () => (
  <Card className="p-8 hologram-border text-center">
    <h2 className="text-2xl font-bold text-primary mb-4">Profile</h2>
    <p className="text-muted-foreground">Manage your profile and preferences...</p>
  </Card>
);

const SettingsView = () => (
  <Card className="p-8 hologram-border text-center">
    <h2 className="text-2xl font-bold text-primary mb-4">Settings</h2>
    <p className="text-muted-foreground">Customize your SOPIAI experience...</p>
  </Card>
);

export default Index;
