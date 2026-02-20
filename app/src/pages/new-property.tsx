import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useUIStore } from "@/stores/ui-store";
import { useEffect } from "react";
import { toast } from "sonner";

const propertySchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    code: z.string().min(2, "Code must be at least 2 characters"),
    type: z.enum(["hotel", "apartment", "resort", "villa"]),
    address: z.object({
        line1: z.string().min(5, "Address is required"),
        city: z.string().min(2, "City is required"),
        country: z.string().min(2, "Country is required"),
    }),
});

type PropertyFormValues = z.infer<typeof propertySchema>;

export function NewPropertyPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { setBreadcrumbs } = useUIStore();
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setBreadcrumbs([
            { title: t("nav.properties"), href: "/properties" },
            { title: t("propertyForm.title"), href: "/properties/new" },
        ]);
    }, [setBreadcrumbs, t]);

    const form = useForm<PropertyFormValues>({
        resolver: zodResolver(propertySchema),
        defaultValues: {
            name: "",
            code: "",
            type: "hotel",
            address: {
                line1: "",
                city: "",
                country: "",
            },
        },
    });

    async function onSubmit(data: PropertyFormValues) {
        setIsSubmitting(true);
        // TODO: Connect to backend API
        await new Promise((resolve) => setTimeout(resolve, 1000)); // Mock API call
        console.log(data);
        toast.success(t("propertyForm.success"));
        setIsSubmitting(false);
        navigate("/properties");
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link to="/properties">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t("propertyForm.title")}</h1>
                    <p className="text-muted-foreground">
                        {t("propertyForm.subtitle")}
                    </p>
                </div>
            </div>

            <div className="max-w-2xl border rounded-lg p-6 bg-card">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t("propertyForm.name.label")}</FormLabel>
                                        <FormControl>
                                            <Input placeholder={t("propertyForm.name.placeholder")} {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="code"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t("propertyForm.code.label")}</FormLabel>
                                        <FormControl>
                                            <Input placeholder={t("propertyForm.code.placeholder")} {...field} />
                                        </FormControl>
                                        <FormDescription>
                                            {t("propertyForm.code.description")}
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>{t("propertyForm.type.label")}</FormLabel>
                                    <Select
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder={t("propertyForm.type.placeholder")} />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="hotel">{t("propertyForm.types.hotel")}</SelectItem>
                                            <SelectItem value="resort">{t("propertyForm.types.resort")}</SelectItem>
                                            <SelectItem value="apartment">{t("propertyForm.types.apartment")}</SelectItem>
                                            <SelectItem value="villa">{t("propertyForm.types.villa")}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">{t("propertyForm.location")}</h3>
                            <FormField
                                control={form.control}
                                name="address.line1"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>{t("propertyForm.address.label")}</FormLabel>
                                        <FormControl>
                                            <Input placeholder={t("propertyForm.address.placeholder")} {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="address.city"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t("propertyForm.city.label")}</FormLabel>
                                            <FormControl>
                                                <Input placeholder={t("propertyForm.city.placeholder")} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="address.country"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t("propertyForm.country.label")}</FormLabel>
                                            <FormControl>
                                                <Input placeholder={t("propertyForm.country.placeholder")} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => navigate("/properties")}
                            >
                                {t("cancel")}
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                {isSubmitting ? t("propertyForm.creating") : t("propertyForm.createButton")}
                            </Button>
                        </div>
                    </form>
                </Form>
            </div>
        </div>
    );
}
