// ============================================================
// EcoGuide AI — Main Application
// Router configuration and app structure
// ============================================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/layout/Layout';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Calculator from './pages/Calculator';
import Coach from './pages/Coach';
import Roadmap from './pages/Roadmap';
import Challenges from './pages/Challenges';
import Insights from './pages/Insights';
import Settings from './pages/Settings';

function AppRoutes() {
  const { state } = useApp();

  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            state.onboardingComplete ? <Navigate to="/dashboard" replace /> : <Onboarding />
          }
        />
        <Route
          path="/dashboard"
          element={state.onboardingComplete ? <Dashboard /> : <Navigate to="/" replace />}
        />
        <Route
          path="/calculator"
          element={state.onboardingComplete ? <Calculator /> : <Navigate to="/" replace />}
        />
        <Route
          path="/coach"
          element={state.onboardingComplete ? <Coach /> : <Navigate to="/" replace />}
        />
        <Route
          path="/roadmap"
          element={state.onboardingComplete ? <Roadmap /> : <Navigate to="/" replace />}
        />
        <Route
          path="/challenges"
          element={state.onboardingComplete ? <Challenges /> : <Navigate to="/" replace />}
        />
        <Route
          path="/insights"
          element={state.onboardingComplete ? <Insights /> : <Navigate to="/" replace />}
        />
        <Route
          path="/settings"
          element={state.onboardingComplete ? <Settings /> : <Navigate to="/" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
