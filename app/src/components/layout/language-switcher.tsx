import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useEffect, useCallback } from "react";

export function LanguageSwitcher() {
    const { i18n } = useTranslation();

    const changeLanguage = useCallback(
        (lng: string) => {
            i18n.changeLanguage(lng);
        },
        [i18n]
    );

    useEffect(() => {
        document.dir = i18n.dir();
    }, [i18n, i18n.language]);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Globe className="h-4 w-4" />
                    <span className="sr-only">Switch language</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => changeLanguage("en")}>
                    <span className="flex items-center gap-2">
                        <span>🇺🇸 English</span>
                        {i18n.language === "en" && <Check className="h-4 w-4" />}
                    </span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage("fr")}>
                    <span className="flex items-center gap-2">
                        <span>🇫🇷 Français</span>
                        {i18n.language === "fr" && <Check className="h-4 w-4" />}
                    </span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => changeLanguage("ar")}>
                    <span className="flex items-center gap-2">
                        <span>🇸🇦 العربية</span>
                        {i18n.language === "ar" && <Check className="h-4 w-4" />}
                    </span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
