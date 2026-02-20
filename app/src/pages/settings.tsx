import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useUIStore } from "@/stores/ui-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings,
  User,
  Shield,
  Plug,
  Bell,
  Building2,
} from "lucide-react";

import { TeamSettings } from "@/components/settings/team-settings";
import { IntegrationsSettings } from "@/components/settings/integrations-settings";
import { RolesSettings } from "@/components/settings/roles-settings";

export function SettingsPage() {
  const { setBreadcrumbs } = useUIStore();
  const { t } = useTranslation();

  useEffect(() => {
    setBreadcrumbs([
      { title: t("settings.title"), href: "/settings" },
    ]);
  }, [setBreadcrumbs, t]);

  return (
    <div className="space-y-6 page-enter">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("settings.title")}</h1>
        <p className="text-muted-foreground mt-1">
          {t("settings.subtitle")}
        </p>
      </div>

      {/* Settings tabs */}
      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6 lg:w-auto">
          <TabsTrigger value="general">
            <Settings className="mr-2 h-4 w-4" />
            {t("settings.tabs.general")}
          </TabsTrigger>
          <TabsTrigger value="property">
            <Building2 className="mr-2 h-4 w-4" />
            {t("settings.tabs.property")}
          </TabsTrigger>
          <TabsTrigger value="users">
            <User className="mr-2 h-4 w-4" />
            {t("settings.tabs.users")}
          </TabsTrigger>
          <TabsTrigger value="roles">
            <Shield className="mr-2 h-4 w-4" />
            {t("settings.tabs.roles")}
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="mr-2 h-4 w-4" />
            {t("settings.tabs.notifications")}
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <Plug className="mr-2 h-4 w-4" />
            {t("settings.tabs.integrations")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4">
          <Card className="card-hover">
            <CardHeader>
              <CardTitle>{t("settings.general.title")}</CardTitle>
              <CardDescription>
                {t("settings.general.subtitle")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="org-name">{t("settings.general.orgName")}</Label>
                  <Input id="org-name" defaultValue="Downtown Hotel Group" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org-email">{t("settings.general.contactEmail")}</Label>
                  <Input id="org-email" type="email" defaultValue="contact@downtownhotel.com" />
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="timezone">{t("settings.general.timezone")}</Label>
                  <Select defaultValue="america-new_york">
                    <SelectTrigger id="timezone">
                      <SelectValue placeholder={t("settings.general.selectTimezone")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="america-new_york">America/New York</SelectItem>
                      <SelectItem value="america-los_angeles">America/Los Angeles</SelectItem>
                      <SelectItem value="europe-london">Europe/London</SelectItem>
                      <SelectItem value="europe-paris">Europe/Paris</SelectItem>
                      <SelectItem value="asia-dubai">Asia/Dubai</SelectItem>
                      <SelectItem value="asia-tokyo">Asia/Tokyo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">{t("settings.general.currency")}</Label>
                  <Select defaultValue="usd">
                    <SelectTrigger id="currency">
                      <SelectValue placeholder={t("settings.general.selectCurrency")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="usd">USD ($)</SelectItem>
                      <SelectItem value="eur">EUR (€)</SelectItem>
                      <SelectItem value="gbp">GBP (£)</SelectItem>
                      <SelectItem value="aed">AED (د.إ)</SelectItem>
                      <SelectItem value="mad">MAD (د.م)</SelectItem>
                      <SelectItem value="jpy">JPY (¥)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t("settings.general.darkMode")}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.general.darkModeDesc")}
                  </p>
                </div>
                <Switch />
              </div>

              <div className="flex justify-end">
                <Button className="gradient-primary hover:opacity-90 transition-all">{t("settings.general.saveChanges")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="property" className="space-y-4">
          <Card className="card-hover">
            <CardHeader>
              <CardTitle>{t("settings.property.title")}</CardTitle>
              <CardDescription>
                {t("settings.property.subtitle")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="checkin-time">{t("settings.property.checkinTime")}</Label>
                  <Input id="checkin-time" type="time" defaultValue="15:00" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checkout-time">{t("settings.property.checkoutTime")}</Label>
                  <Input id="checkout-time" type="time" defaultValue="11:00" />
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t("settings.property.autoAssign")}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.property.autoAssignDesc")}
                  </p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t("settings.property.requireDeposit")}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.property.requireDepositDesc")}
                  </p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex justify-end">
                <Button className="gradient-primary hover:opacity-90 transition-all">{t("settings.general.saveChanges")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card className="card-hover">
            <CardContent className="pt-6">
              <TeamSettings />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="space-y-4">
          <Card className="card-hover">
            <CardContent className="pt-6">
              <RolesSettings />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card className="card-hover">
            <CardHeader>
              <CardTitle>{t("settings.notifications.title")}</CardTitle>
              <CardDescription>
                {t("settings.notifications.subtitle")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t("settings.notifications.email")}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.notifications.emailDesc")}
                  </p>
                </div>
                <Switch defaultChecked />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t("settings.notifications.newBooking")}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.notifications.newBookingDesc")}
                  </p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t("settings.notifications.checkinReminders")}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.notifications.checkinRemindersDesc")}
                  </p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{t("settings.notifications.maintenanceAlerts")}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t("settings.notifications.maintenanceAlertsDesc")}
                  </p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex justify-end">
                <Button className="gradient-primary hover:opacity-90 transition-all">{t("settings.general.saveChanges")}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <Card className="card-hover">
            <CardContent className="pt-6">
              <IntegrationsSettings />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
