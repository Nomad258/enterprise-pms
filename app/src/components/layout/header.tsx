import { Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUIStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import type { Property } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Search,
  Bell,
  Menu,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
  Building2,
  ChevronDown,
  Check,
  Calendar as CalendarIcon,
} from "lucide-react";
import { useState, useEffect } from "react";
import { LanguageSwitcher } from "./language-switcher";
import { getInitials, formatDateTime } from "@/lib/utils";
import { useTheme } from "@/components/theme-provider";
import { useTranslation } from "react-i18next";

// Mock properties for property switcher
const mockProperties: Property[] = [
  {
    id: "1",
    tenantId: "t1",
    name: "Downtown Hotel",
    code: "DTH",
    propertyType: "hotel",
    status: "active",
    address: {
      line1: "123 Main St",
      city: "New York",
      country: "USA",
      postalCode: "10001"
    },
    contact: {
      email: "contact@downtown.com",
      phone: "+1234567890"
    },
    settings: {
      checkInTime: "15:00",
      checkOutTime: "11:00",
      timezone: "America/New_York",
      currency: "USD",
      language: "en"
    },
    amenities: ["wifi", "pool", "gym"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "2",
    tenantId: "t1",
    name: "Uptown Residences",
    code: "UTR",
    propertyType: "apartment",
    status: "active",
    address: {
      line1: "456 Park Ave",
      city: "New York",
      country: "USA",
      postalCode: "10022"
    },
    contact: {
      email: "contact@uptown.com",
      phone: "+1987654321"
    },
    settings: {
      checkInTime: "14:00",
      checkOutTime: "12:00",
      timezone: "America/New_York",
      currency: "USD",
      language: "en"
    },
    amenities: ["parking", "gym"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: "3",
    tenantId: "t1",
    name: "Seaside Resort",
    code: "SSR",
    propertyType: "hotel",
    status: "active",
    address: {
      line1: "789 Ocean Dr",
      city: "Miami",
      country: "USA",
      postalCode: "33139"
    },
    contact: {
      email: "contact@seaside.com",
      phone: "+1122334455"
    },
    settings: {
      checkInTime: "16:00",
      checkOutTime: "11:00",
      timezone: "America/New_York",
      currency: "USD",
      language: "en"
    },
    amenities: ["beach", "pool", "spa"],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
];


// Mock notifications
const mockNotifications: Array<{
  id: string;
  type: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}> = [
    {
      id: "1",
      type: "info",
      title: "New Booking",
      message: "Room 301 booked for Feb 15-18",
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    },
    {
      id: "2",
      type: "warning",
      title: "Maintenance Required",
      message: "HVAC issue reported in Room 205",
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
      id: "3",
      type: "success",
      title: "Payment Received",
      message: "$875.00 received for Booking #1234",
      read: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    },
  ];

export function Header() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, currentProperty, setCurrentProperty, logout } = useAuthStore();
  const { toggleSidebar, unreadCount, markNotificationAsRead, markAllNotificationsAsRead } = useUIStore();
  const { theme, setTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Keyboard shortcut for search
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-card px-4 lg:px-6">
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={toggleSidebar}
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle sidebar</span>
      </Button>

      {/* Search */}
      <Button
        variant="outline"
        className="relative h-8 w-full justify-start rounded-md bg-muted text-sm font-normal text-muted-foreground shadow-none sm:pr-12 md:w-40 lg:w-64"
        onClick={() => setSearchOpen(true)}
      >
        <Search className="mr-2 h-3.5 w-3.5" />
        {t("search")}...
        <kbd className="pointer-events-none absolute right-[0.3rem] top-[0.3rem] hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
        <CommandInput placeholder={`${t("search")}...`} />
        <CommandList>
          <CommandEmpty>{t("noData")}</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem onSelect={() => { setSearchOpen(false); }}>
              <CalendarIcon className="mr-2 h-4 w-4" />
              <span>Calendar</span>
            </CommandItem>
            <CommandItem onSelect={() => { setSearchOpen(false); }}>
              <User className="mr-2 h-4 w-4" />
              <span>Search Guests</span>
            </CommandItem>
            <CommandItem onSelect={() => { setSearchOpen(false); }}>
              <Building2 className="mr-2 h-4 w-4" />
              <span>Search Properties</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading={t("header.quickActions")}>
            <CommandItem onSelect={() => { setSearchOpen(false); navigate("/bookings/new"); }}>
              <span>{t("header.newBooking")}</span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => { setSearchOpen(false); navigate("/guests/new"); }}>
              <span>{t("header.newGuest")}</span>
              <CommandShortcut>⌘G</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <div className="ml-auto flex items-center gap-2">
        {/* Property Switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="hidden md:flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span className="max-w-[150px] truncate">
                {currentProperty?.name || t("header.selectProperty")}
              </span>
              <ChevronDown className="h-3 w-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{t("header.switchProperty")}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {mockProperties.map((property) => (
              <DropdownMenuItem
                key={property.id}
                onClick={() => setCurrentProperty(property)}
                className="flex items-center justify-between"
              >
                <span>{property.name}</span>
                {currentProperty?.id === property.id && (
                  <Check className="h-4 w-4" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Language Switcher */}
        <LanguageSwitcher />

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
          <span className="sr-only">Toggle theme</span>
        </Button>

        {/* Notifications */}
        <Sheet open={notificationsOpen} onOpenChange={setNotificationsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                  {unreadCount}
                </span>
              )}
              <span className="sr-only">Notifications</span>
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-md">
            <SheetHeader className="flex flex-row items-center justify-between">
              <SheetTitle>Notifications</SheetTitle>
              {unreadCount > 0 && (
                <Button variant="ghost" size="sm" onClick={markAllNotificationsAsRead}>
                  Mark all read
                </Button>
              )}
            </SheetHeader>
            <div className="mt-4 space-y-4">
              {mockNotifications.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground">
                  No notifications
                </p>
              ) : (
                mockNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "flex items-start gap-3 rounded-lg border p-3",
                      !notification.read && "bg-muted"
                    )}
                    onClick={() => markNotificationAsRead(notification.id)}
                  >
                    <div
                      className={cn(
                        "mt-0.5 h-2 w-2 rounded-full",
                        notification.type === "info" && "bg-blue-500",
                        notification.type === "success" && "bg-green-500",
                        notification.type === "warning" && "bg-amber-500",
                        notification.type === "error" && "bg-red-500"
                      )}
                    />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{notification.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(notification.createdAt)}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </div>
                ))
              )}
            </div>
          </SheetContent>
        </Sheet>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatar} alt={user?.firstName} />
                <AvatarFallback>{getInitials(user?.firstName, user?.lastName)}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link to="/profile">
                  <User className="mr-2 h-4 w-4" />
                  {t("nav.settings")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  {t("nav.settings")}
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              {t("logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
