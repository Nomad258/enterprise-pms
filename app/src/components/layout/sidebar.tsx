import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUIStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  LayoutDashboard,
  Building2,
  Calendar,
  Users,
  Wrench,
  DollarSign,
  BarChart2,
  Settings,
  ChevronDown,
  ChevronRight,
  Hotel,
  Sparkles,
  Hammer,
  FileText,
  Shield,
  Plug,
  Cog,
  List,
  Plus,
  CalendarDays,
  ChevronLeft,
  Moon,
  TrendingUp,
  Wallet,
  ClipboardList,
} from "lucide-react";

interface NavItem {
  titleKey: string;
  href: string;
  icon: React.ElementType;
  permissions?: string[];
  badge?: number;
  children?: NavItem[];
}

const navigation: NavItem[] = [
  {
    titleKey: "nav.dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    titleKey: "nav.properties",
    href: "/properties",
    icon: Building2,
    permissions: ["property:read"],
    children: [
      { titleKey: "nav.allProperties", href: "/properties", icon: List },
      { titleKey: "nav.addProperty", href: "/properties/new", icon: Plus, permissions: ["property:create"] },
    ],
  },
  {
    titleKey: "nav.bookings",
    href: "/bookings",
    icon: Calendar,
    permissions: ["booking:read"],
    children: [
      { titleKey: "nav.listView", href: "/bookings", icon: List },
      { titleKey: "nav.calendar", href: "/bookings/calendar", icon: CalendarDays },
      { titleKey: "nav.newBooking", href: "/bookings/new", icon: Plus, permissions: ["booking:create"] },
    ],
  },
  {
    titleKey: "nav.guests",
    href: "/guests",
    icon: Users,
    permissions: ["guest:read"],
  },
  {
    titleKey: "nav.operations",
    href: "/operations",
    icon: Wrench,
    children: [
      { titleKey: "nav.housekeeping", href: "/operations/housekeeping", icon: Sparkles, permissions: ["task:read"] },
      { titleKey: "nav.maintenance", href: "/operations/maintenance", icon: Hammer, permissions: ["ticket:read"] },
      { titleKey: "nav.nightAudit", href: "/operations/night-audit", icon: Moon, permissions: ["audit:read"] },
    ],
  },
  {
    titleKey: "nav.financial",
    href: "/financial",
    icon: DollarSign,
    permissions: ["invoice:read"],
    children: [
      { titleKey: "nav.invoices", href: "/financial/invoices", icon: FileText },
      { titleKey: "nav.payments", href: "/financial/payments", icon: Wallet, permissions: ["payment:read"] },
      { titleKey: "nav.rateManagement", href: "/financial/rate-management", icon: TrendingUp },
      { titleKey: "nav.reports", href: "/financial/reports", icon: ClipboardList },
    ],
  },
  {
    titleKey: "nav.analytics",
    href: "/analytics",
    icon: BarChart2,
    permissions: ["analytics:read"],
  },
  {
    titleKey: "nav.settings",
    href: "/settings",
    icon: Settings,
    children: [
      { titleKey: "nav.users", href: "/settings/users", icon: Users, permissions: ["user:read"] },
      { titleKey: "nav.roles", href: "/settings/roles", icon: Shield, permissions: ["role:manage"] },
      { titleKey: "nav.integrations", href: "/settings/integrations", icon: Plug, permissions: ["integration:manage"] },
      { titleKey: "nav.general", href: "/settings/general", icon: Cog },
    ],
  },
];

function NavItemComponent({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const location = useLocation();
  const { hasAnyPermission } = useAuthStore();
  const { t } = useTranslation();

  const title = t(item.titleKey);
  const isActive = location.pathname === item.href ||
    (item.href !== "/" && location.pathname.startsWith(item.href + "/")) ||
    (item.href !== "/" && location.pathname.startsWith(item.href));
  const hasChildren = item.children && item.children.length > 0;

  // Check if any child is active
  const isChildActive = item.children?.some(
    (child) => location.pathname === child.href || location.pathname.startsWith(child.href + "/")
  ) ?? false;

  // Auto-open when a child is active
  const [isOpen, setIsOpen] = useState(isActive || isChildActive);

  // Filter children by permission
  const visibleChildren = item.children?.filter(
    (child) => !child.permissions || hasAnyPermission(child.permissions)
  );

  // Check permissions (after all hooks)
  if (item.permissions && !hasAnyPermission(item.permissions)) {
    return null;
  }

  if (collapsed) {
    return (
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              to={item.href}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-lg transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm glow-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              <span className="sr-only">{title}</span>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right" className="flex items-center gap-4">
            {title}
            {item.badge && (
              <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
                {item.badge}
              </span>
            )}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  if (hasChildren && visibleChildren && visibleChildren.length > 0) {
    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <button
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon className="h-4 w-4" />
              {title}
            </div>
            {isOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-1 pl-9 pt-1">
          {visibleChildren.map((child) => (
            <Link
              key={child.href}
              to={child.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                location.pathname === child.href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <child.icon className="h-4 w-4" />
              {t(child.titleKey)}
            </Link>
          ))}
        </CollapsibleContent>
      </Collapsible>
    );
  }

  return (
    <Link
      to={item.href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
        isActive
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      <item.icon className="h-4 w-4" />
      {title}
      {item.badge && (
        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/20 px-1 text-[10px] font-medium">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

export function Sidebar() {
  const { sidebarOpen, sidebarCollapsed, toggleSidebar, setSidebarCollapsed } = useUIStore();
  const { tenant } = useAuthStore();
  const { t } = useTranslation();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => toggleSidebar()}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-screen border-r bg-card/80 backdrop-blur-xl transition-all duration-300",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          sidebarCollapsed ? "w-[70px]" : "w-[260px]"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex h-14 items-center justify-between border-b px-3">
            <Link to="/" className="flex items-center gap-2 font-semibold">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary shadow-sm">
                <Hotel className="h-4 w-4 text-white" />
              </div>
              {!sidebarCollapsed && (
                <span className="truncate">{tenant?.name || t("auth.platformName")}</span>
              )}
            </Link>
            {!sidebarCollapsed && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 hidden lg:flex"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-3 py-4 custom-scrollbar">
            <nav className={cn("space-y-1", sidebarCollapsed && "flex flex-col items-center space-y-2")}>
              {navigation.map((item) => (
                <NavItemComponent key={item.href} item={item} collapsed={sidebarCollapsed} />
              ))}
            </nav>
          </ScrollArea>

          {/* Footer */}
          {!sidebarCollapsed && (
            <div className="border-t p-3">
              <div className="rounded-lg bg-gradient-to-r from-primary/5 to-accent/5 p-3 border border-primary/10">
                <p className="text-xs text-muted-foreground">{t("nav.plan")}</p>
                <p className="text-sm font-medium capitalize">{tenant?.plan || "Standard"}</p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
