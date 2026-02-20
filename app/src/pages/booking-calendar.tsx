import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format, addDays, startOfToday } from "date-fns";
import {
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    Filter,
    Search,
    Plus
} from "lucide-react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

import { TimelineView } from "@/components/calendar/timeline-view";
import { rooms as mockRoomsForCalendar, bookings as mockBookingsForCalendar } from "@/lib/mock-calendar-data";
import { cn } from "@/lib/utils";

export function BookingCalendarPage() {
    const { t } = useTranslation();
    const [startDate, setStartDate] = useState<Date>(startOfToday());

    const handlePreviousPeriod = () => {
        setStartDate(prev => addDays(prev, -7));
    };

    const handleNextPeriod = () => {
        setStartDate(prev => addDays(prev, 7));
    };

    const handleToday = () => {
        setStartDate(startOfToday());
    };

    return (
        <ScrollArea className="h-full">
            <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">{t('nav.bookings')}</h2>
                        <p className="text-muted-foreground">Manage room availability and reservations.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button className="gradient-primary">
                            <Plus className="mr-2 h-4 w-4" />
                            New Booking
                        </Button>
                    </div>
                </div>

                <div className="flex items-center justify-between bg-card p-4 rounded-lg border shadow-sm">
                    <div className="flex items-center space-x-2">
                        <Button variant="outline" size="icon" onClick={handlePreviousPeriod}>
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-[240px] justify-start text-left font-normal",
                                        !startDate && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {startDate ? format(startDate, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={startDate}
                                    onSelect={(date) => date && setStartDate(date)}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                        <Button variant="outline" size="icon" onClick={handleNextPeriod}>
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                        <Button variant="secondary" onClick={handleToday}>Today</Button>
                    </div>

                    <div className="flex items-center space-x-2">
                        <div className="relative w-64">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search rooms or guests..."
                                className="pl-8 h-9"
                            />
                        </div>
                        <Button variant="outline" size="sm">
                            <Filter className="mr-2 h-4 w-4" />
                            Filter
                        </Button>
                    </div>
                </div>

                <div className="bg-card rounded-lg shadow-sm">
                    <TimelineView
                        rooms={mockRoomsForCalendar}
                        bookings={mockBookingsForCalendar.map(b => ({
                            id: b.id,
                            roomId: b.units[0]?.unitId || "101", // Fallback for mock data if units empty
                            guestName: b.primaryGuest ? `${b.primaryGuest.firstName} ${b.primaryGuest.lastName}` : "Unknown Guest",
                            checkIn: b.checkIn,
                            checkOut: b.checkOut,
                            status: b.status,
                            color: b.status === 'checked_in' ? 'bg-blue-500' :
                                b.status === 'confirmed' ? 'bg-green-500' :
                                    b.status === 'checked_out' ? 'bg-gray-500' : 'bg-yellow-500'
                        }))}
                        startDate={startDate}
                        daysToShow={21}
                    />
                </div>
            </div>
        </ScrollArea>
    );
}
