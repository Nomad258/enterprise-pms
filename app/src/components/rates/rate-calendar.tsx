import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatCurrency, cn } from "@/lib/utils";

interface RateCalendarDay {
    date: string;
    rate: number;
    occupancy: number;
    restriction: string | null;
}

interface RateCalendarProps {
    data: RateCalendarDay[];
}

export function RateCalendar({ data }: RateCalendarProps) {
    const getOccupancyColor = (occupancy: number) => {
        if (occupancy >= 90) return "bg-red-100 text-red-900 border-red-200";
        if (occupancy >= 75) return "bg-orange-100 text-orange-900 border-orange-200";
        if (occupancy >= 50) return "bg-blue-100 text-blue-900 border-blue-200";
        return "bg-green-100 text-green-900 border-green-200";
    };

    return (
        <div className="grid grid-cols-7 gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <div key={day} className="text-center text-xs font-semibold text-muted-foreground py-2">
                    {day}
                </div>
            ))}

            {data.map((day) => (
                <TooltipProvider key={day.date}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Card className={cn(
                                "p-2 min-h-[80px] flex flex-col justify-between hover:shadow-md transition-shadow cursor-pointer border-l-4",
                                getOccupancyColor(day.occupancy),
                                day.restriction === "CTA" ? "border-l-red-500" :
                                    day.restriction ? "border-l-orange-500" : "border-l-transparent"
                            )}>
                                <div className="flex justify-between items-start">
                                    <span className="text-xs font-medium">{format(new Date(day.date), "d")}</span>
                                    {day.restriction && (
                                        <span className="text-[10px] bg-white/50 px-1 rounded">
                                            {day.restriction === "CTA" ? "Closed" : "Restr."}
                                        </span>
                                    )}
                                </div>
                                <div className="mt-2 text-center">
                                    <div className="font-bold text-sm">{formatCurrency(day.rate)}</div>
                                    <div className="text-xs opacity-75">{day.occupancy}% Occ</div>
                                </div>
                            </Card>
                        </TooltipTrigger>
                        <TooltipContent>
                            <div className="text-sm">
                                <p className="font-bold">{format(new Date(day.date), "PPP")}</p>
                                <p>Rate: {formatCurrency(day.rate)}</p>
                                <p>Occupancy: {day.occupancy}%</p>
                                {day.restriction && <p className="text-red-500">{day.restriction}</p>}
                            </div>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            ))}
        </div>
    );
}
