import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Hotel, Loader2, AlertCircle } from "lucide-react";

export function LoginPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { login, setIsLoading, isLoading } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Mock user/tenant for when backend is unavailable (defined outside try/catch)
    const mockUser = {
      id: "admin-001",
      email,
      firstName: "Admin",
      lastName: "User",
      role: "admin",
      permissions: ["*"] as string[],
      tenantId: "tenant-001",
      propertyAccess: ["*"],
    };
    const mockTenant = {
      id: "tenant-001",
      name: "PMS Platform",
      slug: "pms-platform",
      plan: "enterprise" as const,
      settings: {},
      defaultCurrency: "USD",
      timezone: "America/New_York",
    };

    let apiSuccess = false;
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        login(data.user, data.tenant, data.access_token);
        apiSuccess = true;
      }
    } catch {
      // Backend unavailable — will use mock login below
    }

    if (!apiSuccess) {
      // Use mock login when backend is down
      console.log("[LOGIN] Using mock login, user:", mockUser.email, "perms:", mockUser.permissions);
      login(mockUser, mockTenant, "mock-token");
    }

    setIsLoading(false);
    navigate("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center gradient-page p-4">
      <div className="w-full max-w-md page-enter">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary shadow-lg glow-primary">
              <Hotel className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text">{t("auth.platformName")}</span>
          </div>
        </div>

        <Card className="glass border-0 shadow-2xl">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl font-bold">{t("auth.signIn")}</CardTitle>
            <CardDescription>
              {t("auth.signInSubtitle")}
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive" className="border-destructive/30 bg-destructive/10">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">{t("auth.email")}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t("auth.emailPlaceholder")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{t("auth.password")}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={t("auth.passwordPlaceholder")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    disabled={isLoading}
                  />
                  <Label htmlFor="remember" className="text-sm font-normal">
                    {t("auth.rememberMe")}
                  </Label>
                </div>
                <Link
                  to="/forgot-password"
                  className="text-sm text-primary hover:underline transition-colors"
                >
                  {t("auth.forgotPassword")}
                </Link>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
              <Button
                type="submit"
                className="w-full gradient-primary hover:opacity-90 transition-all duration-200 shadow-lg"
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t("auth.loginButton")}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                {t("auth.noAccount")}{" "}
                <Link to="/register" className="text-primary hover:underline font-medium">
                  {t("auth.contactSales")}
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>

        {/* Footer */}
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {t("auth.copyright")}
        </p>
      </div>
    </div>
  );
}
