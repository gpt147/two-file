import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Brain, 
  MessageSquare, 
  FileText, 
  Search, 
  Users, 
  Settings,
  TrendingUp,
  BookOpen,
  Mic,
  Share2
} from 'lucide-react';

const DashboardCard = ({ 
  icon: Icon, 
  title, 
  description, 
  onClick,
  gradient = false 
}: {
  icon: any;
  title: string;
  description: string;
  onClick: () => void;
  gradient?: boolean;
}) => (
  <Card className={`p-6 cursor-pointer transition-all duration-300 hover:scale-105 hologram-border ${
    gradient ? 'bg-gradient-to-br from-primary/10 to-primary/5' : ''
  }`} onClick={onClick}>
    <div className="flex flex-col items-center text-center space-y-3">
      <div className="p-3 rounded-full bg-primary/20 neon-glow">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  </Card>
);

export const Dashboard = () => {
  const dashboardItems = [
    {
      icon: Brain,
      title: "AI Chat Assistant",
      description: "Intelligent conversations with advanced AI models",
      gradient: true,
      onClick: () => console.log('AI Chat clicked')
    },
    {
      icon: FileText,
      title: "Content Creation",
      description: "Generate essays, reports, and creative content",
      onClick: () => console.log('Content Creation clicked')
    },
    {
      icon: Search,
      title: "Smart Search",
      description: "Advanced search with AI-powered insights",
      onClick: () => console.log('Smart Search clicked')
    },
    {
      icon: Mic,
      title: "Voice Assistant",
      description: "Text-to-speech and voice interactions",
      onClick: () => console.log('Voice Assistant clicked')
    },
    {
      icon: BookOpen,
      title: "Study Materials",
      description: "Personalized learning resources and notes",
      onClick: () => console.log('Study Materials clicked')
    },
    {
      icon: Users,
      title: "Community",
      description: "Connect with other students and experts",
      onClick: () => console.log('Community clicked')
    },
    {
      icon: TrendingUp,
      title: "Analytics",
      description: "Track your learning progress and achievements",
      onClick: () => console.log('Analytics clicked')
    },
    {
      icon: Settings,
      title: "Preferences",
      description: "Customize your SOPIAI experience",
      onClick: () => console.log('Settings clicked')
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
          Welcome to SOPIAI
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your intelligent student AI assistant, powered by cutting-edge technology
        </p>
      </div>

      {/* Quick Actions */}
      <div className="flex justify-center space-x-4">
        <Button variant="default" size="lg" className="neon-glow">
          <MessageSquare className="w-4 h-4 mr-2" />
          Start Chat
        </Button>
        <Button variant="outline" size="lg" className="hologram-border">
          <Share2 className="w-4 h-4 mr-2" />
          Share
        </Button>
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardItems.map((item, index) => (
          <DashboardCard
            key={index}
            icon={item.icon}
            title={item.title}
            description={item.description}
            onClick={item.onClick}
            gradient={item.gradient}
          />
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Card className="p-6 text-center hologram-border">
          <div className="text-2xl font-bold text-primary">127</div>
          <div className="text-sm text-muted-foreground">Questions Answered</div>
        </Card>
        <Card className="p-6 text-center hologram-border">
          <div className="text-2xl font-bold text-primary">23</div>
          <div className="text-sm text-muted-foreground">Documents Created</div>
        </Card>
        <Card className="p-6 text-center hologram-border">
          <div className="text-2xl font-bold text-primary">8.5h</div>
          <div className="text-sm text-muted-foreground">Study Time</div>
        </Card>
      </div>
    </div>
  );
};