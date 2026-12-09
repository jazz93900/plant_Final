import React, { Suspense } from 'react';
import { useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import TabBar from './components/TabBar';
import GardenBackground from './components/GardenBackground';
import { mapRouteToScene } from './components/garden/gardenTokens';

// Pages
import SplashPage from './pages/SplashPage';
import LoginPage from './pages/LoginPage';
import QuestionnairePage from './pages/QuestionnairePage';
import ScannerPage from './pages/ScannerPage';
import TriagePage from './pages/TriagePage';
import ResultsPage from './pages/ResultsPage';
import WeatherPage from './pages/WeatherPage';
import ChatPage from './pages/ChatPage';
import SupportPage from './pages/SupportPage';

export default function App() {
  const {
    route,
    theme,
    weatherData,
    weatherRisk,
    diagnosisResults,
    agribotState,
    mascotVariant,
  } = useApp();

  const scene = mapRouteToScene(route);

  const renderActiveRoute = () => {
    switch (route) {
      case 'welcome':
        return <SplashPage />;
      case 'login':
        return <LoginPage />;
      case 'questionnaire':
        return <QuestionnairePage />;
      case 'scan':
        return <ScannerPage />;
      case 'triage':
        return <TriagePage />;
      case 'results':
        return <ResultsPage />;
      case 'weather':
        return <WeatherPage />;
      case 'chat':
        return <ChatPage />;
      case 'support':
        return <SupportPage />;
      default:
        return <SplashPage />;
    }
  };

  return (
    <div className={`app-root ${route === 'welcome' ? 'route-welcome' : ''}`}>
      {/* Full-viewport Animated Garden Background */}
      <GardenBackground
        theme={theme}
        scene={scene}
        weatherData={weatherData}
        weatherRisk={weatherRisk}
        diagnosisResults={diagnosisResults}
        agribotState={agribotState}
        mascotVariant={mascotVariant}
      />

      {/* Top Navbar */}
      <Navbar />

      {/* Main Dynamic Viewport */}
      <main className="main-viewport-content">
        {renderActiveRoute()}
      </main>

      {/* Mobile Responsive Bottom Tab Bar */}
      <TabBar />
    </div>
  );
}
