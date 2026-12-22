import { Suspense, lazy } from 'react';
import { MotionConfig } from 'motion/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BabyProvider } from './context/BabyContext';
import { ComfortProvider } from './context/ComfortContext';
import { useComfort } from './context/useComfort';
import { ComfortDrawer } from './components/ComfortButton';
import { AdminRoute, ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards';
import AdminLayout from './components/AdminLayout';
import AppShell from './components/AppShell';
import { LoadingCard } from './components/ui';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const GrowthPage = lazy(() => import('./pages/GrowthPage'));
const VaccinationsPage = lazy(() => import('./pages/VaccinationsPage'));
const MilestonesPage = lazy(() => import('./pages/MilestonesPage'));
const ActivitiesPage = lazy(() => import('./pages/ActivitiesPage'));
const HealthRecordsPage = lazy(() => import('./pages/HealthRecordsPage'));
const AppointmentsPage = lazy(() => import('./pages/AppointmentsPage'));
const MemoriesPage = lazy(() => import('./pages/MemoriesPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const ReportsPage = lazy(() => import('./pages/ReportsPage'));
const AssistantPage = lazy(() => import('./pages/AssistantPage'));
const BabiesPage = lazy(() => import('./pages/BabiesPage'));
const ParentProfilePage = lazy(() => import('./pages/ParentProfilePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const PlayHubPage = lazy(() => import('./pages/play/PlayHubPage'));
const ColorExplorerGame = lazy(() => import('./pages/play/ColorExplorerGame'));
const ShapeMatchingGame = lazy(() => import('./pages/play/ShapeMatchingGame'));
const AnimalMemoryGame = lazy(() => import('./pages/play/AnimalMemoryGame'));
const AlphabetExplorerGame = lazy(() => import('./pages/play/AlphabetExplorerGame'));
const CountingAdventureGame = lazy(() => import('./pages/play/CountingAdventureGame'));
const LittleArtistCanvas = lazy(() => import('./pages/play/LittleArtistCanvas'));
const AnimalPuzzleGame = lazy(() => import('./pages/play/AnimalPuzzleGame'));
const LogicExplorerGame = lazy(() => import('./pages/play/LogicExplorerGame'));
const StorePage = lazy(() => import('./pages/store/StorePage'));
const AdminCatalogPage = lazy(() => import('./pages/admin/AdminCatalogPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminAuditLogsPage = lazy(() => import('./pages/admin/AdminAuditLogsPage'));

function RouteFallback() {
  return <LoadingCard variant="dashboard" message="Loading page..." />;
}

function ComfortAwareRoutes() {
  const { settings } = useComfort();

  return (
    <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route
              element={
                <BabyProvider>
                  <AppShell />
                </BabyProvider>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/store" element={<StorePage />} />
              <Route path="/store/wishlist" element={<StorePage wishlist />} />
              <Route path="/store/product/:slug" element={<StorePage />} />
              <Route path="/growth" element={<GrowthPage />} />
              <Route path="/vaccinations" element={<VaccinationsPage />} />
              <Route path="/milestones" element={<MilestonesPage />} />
              <Route path="/activities" element={<ActivitiesPage />} />
              <Route path="/health-records" element={<HealthRecordsPage />} />
              <Route path="/appointments" element={<AppointmentsPage />} />
              <Route path="/memories" element={<MemoriesPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/babies" element={<BabiesPage />} />
              <Route path="/profile" element={<ParentProfilePage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            <Route
              element={
                <BabyProvider>
                  <PlayHubPage />
                </BabyProvider>
              }
              path="/play"
            />
            <Route
              element={
                <BabyProvider>
                  <ColorExplorerGame />
                </BabyProvider>
              }
              path="/play/colors"
            />
            <Route
              element={
                <BabyProvider>
                  <ShapeMatchingGame />
                </BabyProvider>
              }
              path="/play/shapes"
            />
            <Route
              element={
                <BabyProvider>
                  <AnimalMemoryGame />
                </BabyProvider>
              }
              path="/play/memory"
            />
            <Route
              element={
                <BabyProvider>
                  <AlphabetExplorerGame />
                </BabyProvider>
              }
              path="/play/alphabet"
            />
            <Route
              element={
                <BabyProvider>
                  <CountingAdventureGame />
                </BabyProvider>
              }
              path="/play/counting"
            />
            <Route
              element={
                <BabyProvider>
                  <AnimalPuzzleGame />
                </BabyProvider>
              }
              path="/play/puzzles"
            />
            <Route
              element={
                <BabyProvider>
                  <LittleArtistCanvas />
                </BabyProvider>
              }
              path="/play/coloring"
            />
            <Route
              element={
                <BabyProvider>
                  <LogicExplorerGame />
                </BabyProvider>
              }
              path="/play/logic"
            />
          </Route>

          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/catalog" element={<AdminCatalogPage />} />
              <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <ComfortDrawer />
    </MotionConfig>
  );
}

export function AppRoutes() {
  return (
    <ComfortProvider>
      <ComfortAwareRoutes />
    </ComfortProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
