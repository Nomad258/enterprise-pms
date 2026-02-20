import { Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/components/theme-provider";
import { MainLayout } from "@/components/layout/main-layout";
import { LoginPage } from "@/pages/login";
import { DashboardPage } from "@/pages/dashboard";
import { PropertiesPage } from "@/pages/properties";
import { NewPropertyPage } from "@/pages/new-property";
import { BookingsPage } from "@/pages/bookings";
import { NewBookingPage } from "@/pages/new-booking";
import { GuestsPage } from "@/pages/guests";
import { HousekeepingPage } from "@/pages/housekeeping";
import { MaintenancePage } from "@/pages/maintenance";
import { InvoicesPage } from "@/pages/invoices";
import { SettingsPage } from "@/pages/settings";
import { AnalyticsPage } from "@/pages/analytics";
import { ReportsPage } from "@/pages/reports";
import { PaymentsPage } from "@/pages/payments";
import { RateManagementPage } from "@/pages/rate-management";
import { NightAuditPage } from "@/pages/night-audit";
import { GuestProfilePage } from "@/pages/guest-profile";
import { BookingCalendarPage } from "@/pages/booking-calendar";
import { ChannelManagerPage } from "@/pages/channel-manager";
import { useAuthStore } from "@/stores/auth-store";
import { Toaster } from "@/components/ui/sonner";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 3,
    },
  },
});

// Protected route component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// Public route component (redirects to dashboard if already logged in)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function Loading() {
  return (
    <div className="h-screen w-full flex items-center justify-center gradient-page">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary shadow-lg glow-primary">
          <Loader2 className="h-6 w-6 animate-spin text-white" />
        </div>
        <p className="text-sm text-muted-foreground animate-pulse">Loading...</p>
      </div>
    </div>
  );
}

function App() {
  const { i18n } = useTranslation();

  useEffect(() => {
    document.dir = i18n.dir();
    document.documentElement.lang = i18n.language;
  }, [i18n, i18n.language]);

  return (
    <Suspense fallback={<Loading />}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="system" storageKey="pms-theme">
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <LoginPage />
                  </PublicRoute>
                }
              />

              {/* Protected routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="properties" element={<PropertiesPage />} />
                <Route path="properties/new" element={<NewPropertyPage />} />
                <Route path="bookings" element={<BookingsPage />} />
                <Route path="bookings/calendar" element={<BookingCalendarPage />} />
                <Route path="bookings/new" element={<NewBookingPage />} />
                <Route path="guests" element={<GuestsPage />} />
                <Route path="guests/:id" element={<GuestProfilePage />} />

                {/* Operations routes */}
                <Route path="operations" element={<Navigate to="/operations/housekeeping" replace />} />
                <Route path="operations/housekeeping" element={<HousekeepingPage />} />
                <Route path="operations/maintenance" element={<MaintenancePage />} />
                <Route path="operations/night-audit" element={<NightAuditPage />} />
                {/* Direct routes for convenience */}
                <Route path="housekeeping" element={<HousekeepingPage />} />
                <Route path="maintenance" element={<MaintenancePage />} />

                {/* Financial routes */}
                <Route path="financial" element={<Navigate to="/financial/invoices" replace />} />
                <Route path="financial/invoices" element={<InvoicesPage />} />
                <Route path="financial/payments" element={<PaymentsPage />} />
                <Route path="financial/rate-management" element={<RateManagementPage />} />
                <Route path="financial/reports" element={<ReportsPage />} />
                {/* Direct routes for convenience */}
                <Route path="invoices" element={<InvoicesPage />} />

                {/* Analytics */}
                <Route path="analytics" element={<AnalyticsPage />} />

                {/* Integrations & Channel Manager */}
                <Route path="integrations" element={<Navigate to="/integrations/channels" replace />} />
                <Route path="integrations/channels" element={<ChannelManagerPage />} />
                <Route path="channel-manager" element={<ChannelManagerPage />} />

                {/* Settings routes */}
                <Route path="settings" element={<SettingsPage />} />
                <Route path="settings/users" element={<SettingsPage />} />
                <Route path="settings/roles" element={<SettingsPage />} />
                <Route path="settings/integrations" element={<SettingsPage />} />
                <Route path="settings/general" element={<SettingsPage />} />
              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster position="top-right" />
        </ThemeProvider>
      </QueryClientProvider>
    </Suspense>
  );
}

export default App;
