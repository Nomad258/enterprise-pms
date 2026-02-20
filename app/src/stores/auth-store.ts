import { create } from "zustand";
import type { User, Tenant, Property } from "@/types";

interface AuthState {
  // State
  user: User | null;
  tenant: Tenant | null;
  currentProperty: Property | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setTenant: (tenant: Tenant | null) => void;
  setCurrentProperty: (property: Property | null) => void;
  setIsAuthenticated: (value: boolean) => void;
  setIsLoading: (value: boolean) => void;
  login: (user: User, tenant: Tenant, token: string) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
}

// Default admin user for development when backend is unavailable
const DEFAULT_ADMIN_USER: User = {
  id: "admin-001",
  email: "admin@pms.com",
  firstName: "Admin",
  lastName: "User",
  role: "admin",
  permissions: ["*"],
  tenantId: "tenant-001",
  propertyAccess: ["*"],
};

const DEFAULT_TENANT: Tenant = {
  id: "tenant-001",
  name: "PMS Platform",
  slug: "pms-platform",
  plan: "enterprise",
  settings: {},
  defaultCurrency: "USD",
  timezone: "America/New_York",
};

// Load persisted state from localStorage
function loadPersistedState(): Partial<AuthState> {
  try {
    const raw = localStorage.getItem("auth-storage");
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        user: parsed.user ?? null,
        tenant: parsed.tenant ?? null,
        currentProperty: parsed.currentProperty ?? null,
        isAuthenticated: parsed.isAuthenticated ?? false,
      };
    }
  } catch {
    // Ignore parse errors
  }
  return {};
}

// Save state to localStorage
function persistState(state: AuthState) {
  try {
    const data = {
      user: state.user,
      tenant: state.tenant,
      currentProperty: state.currentProperty,
      isAuthenticated: state.isAuthenticated,
    };
    localStorage.setItem("auth-storage", JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

const initialPersisted = loadPersistedState();

export const useAuthStore = create<AuthState>()((set, get) => ({
  // Initial state (merged with persisted)
  user: initialPersisted.user ?? null,
  tenant: initialPersisted.tenant ?? null,
  currentProperty: initialPersisted.currentProperty ?? null,
  isAuthenticated: initialPersisted.isAuthenticated ?? false,
  isLoading: false,

  // Actions
  setUser: (user) => set({ user }),
  setTenant: (tenant) => set({ tenant }),
  setCurrentProperty: (currentProperty) => set({ currentProperty }),
  setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  setIsLoading: (isLoading) => set({ isLoading }),

  login: (user, tenant, token) => {
    // If user/tenant are undefined (e.g., from old code path), use defaults
    const actualUser = user ?? DEFAULT_ADMIN_USER;
    const actualTenant = tenant ?? DEFAULT_TENANT;

    localStorage.setItem("access_token", token || "dev-token");

    const newState = {
      user: actualUser,
      tenant: actualTenant,
      isAuthenticated: true,
      isLoading: false,
    };
    set(newState);

    // Immediately persist (don't rely on subscribe for this critical state change)
    persistState({ ...get(), ...newState });
  },

  logout: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("auth-storage");
    set({
      user: null,
      tenant: null,
      currentProperty: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  hasPermission: (permission) => {
    const { user } = get();
    if (!user) return false;
    return user.permissions.includes(permission) || user.permissions.includes("*");
  },

  hasAnyPermission: (permissions) => {
    const { user } = get();
    if (!user) return false;
    return permissions.some((perm) =>
      user.permissions.includes(perm) || user.permissions.includes("*")
    );
  },
}));

// Subscribe to state changes and persist relevant fields
useAuthStore.subscribe((state) => {
  persistState(state);
});
