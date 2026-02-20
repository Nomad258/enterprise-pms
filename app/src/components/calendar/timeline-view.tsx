import { useMemo } from "react";
import { format, addDays, differenceInDays, startOfDay, parseISO, isSameDay } from "date-fns";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Booking, Unit } from "@/types";

interface CalendarBooking {
    id: string;
    roomId: string;
    guestName: string;
    checkIn: string;
    checkOut: string;
    status: string;
    color: string;
}

interface TimelineViewProps {
    rooms: Unit[];
    bookings: CalendarBooking[];
    startDate: Date;
    daysToShow?: number;
}

const CELL_WIDTH = 60; // Width of each day cell in pixels
const ROW_HEIGHT = 50; // Height of each room row

export function TimelineView({ rooms, bookings, startDate, daysToShow = 14 }: TimelineViewProps) {
    const dates = useMemo(() => {
        return Array.from({ length: daysToShow }).map((_, i) => addDays(startDate, i));
    }, [startDate, daysToShow]);

    const gridWidth = dates.length * CELL_WIDTH;

    const getBookingStyle = (booking: CalendarBooking) => {
        const checkIn = parseISO(booking.checkIn);
        const checkOut = parseISO(booking.checkOut);
        const start = startOfDay(startDate);

        // Calculate offset from start date
        const offsetDays = differenceInDays(checkIn, start);
        // Calculate duration
        const durationDays = differenceInDays(checkOut, checkIn);

        // If booking starts before view start, adjust
        const left = Math.max(0, offsetDays * CELL_WIDTH);
        const width = Math.max(0, durationDays * CELL_WIDTH);

        // If booking ends before view start or starts after view end, hide (handled by filter usually but good to check)
        if (offsetDays + durationDays < 0 || offsetDays >= daysToShow) return { display: 'none' };

        return {
            left: `${left}px`,
            width: `${width - 2}px`, // -2 for margin
        };
    };

    return (
        <div className="border rounded-md overflow-hidden bg-background">
            <div className="flex border-b">
                {/* Room Header Column */}
                <div className="w-48 flex-shrink-0 border-r bg-muted/30 p-4 font-semibold text-sm flex items-end pb-2">
                    Room
                </div>

                {/* Date Header Scroll Area */}
                <ScrollArea className="flex-1">
                    <div className="flex" style={{ width: `${gridWidth}px` }}>
                        {dates.map((date) => (
                            <div
                                key={date.toISOString()}
                                className={cn(
                                    "flex-shrink-0 border-r text-center text-xs py-2 flex flex-col justify-end",
                                    isSameDay(date, new Date()) ? "bg-blue-50" : ""
                                )}
                                style={{ width: `${CELL_WIDTH}px` }}
                            >
                                <span className="font-semibold">{format(date, "d")}</span>
                                <span className="text-muted-foreground">{format(date, "EEE")}</span>
                            </div>
                        ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>
            </div>

            <div className="flex h-[600px] overflow-hidden">
                {/* Room List Column */}
                <div className="w-48 flex-shrink-0 border-r overflow-y-hidden bg-background shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)] z-10">
                    {rooms.map((room) => (
                        <div
                            key={room.id}
                            className="border-b px-4 flex flex-col justify-center"
                            style={{ height: `${ROW_HEIGHT}px` }}
                        >
                            <div className="font-medium text-sm flex justify-between items-center">
                                {room.name}
                                <span className={cn(
                                    "w-2 h-2 rounded-full",
                                    room.housekeepingStatus === 'clean' ? 'bg-green-500' :
                                        room.housekeepingStatus === 'dirty' ? 'bg-orange-500' : 'bg-red-500'
                                )} />
                            </div>
                            <div className="text-xs text-muted-foreground truncate">{room.unitTypeId}</div>
                        </div>
                    ))}
                </div>

                {/* Grid Scroll Area */}
                <ScrollArea className="flex-1">
                    <div className="relative" style={{ width: `${gridWidth}px`, height: `${rooms.length * ROW_HEIGHT}px` }}>
                        {/* Vertical Grid Lines */}
                        <div className="absolute inset-0 flex pointer-events-none">
                            {dates.map((date) => (
                                <div
                                    key={date.toISOString()}
                                    className={cn(
                                        "flex-shrink-0 border-r h-full",
                                        isSameDay(date, new Date()) ? "bg-blue-50/30" : ""
                                    )}
                                    style={{ width: `${CELL_WIDTH}px` }}
                                />
                            ))}
                        </div>

                        {/* Horizontal Rows */}
                        {rooms.map((room, index) => (
                            <div
                                key={room.id}
                                className="border-b relative w-full"
                                style={{ height: `${ROW_HEIGHT}px`, top: `${index * ROW_HEIGHT}px` }} // Actually static flow is fine if we match height
                            >
                                {/* Bookings for this room */}
                                {bookings.filter(b => b.roomId === room.id).map(booking => (
                                    <TooltipProvider key={booking.id}>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <div
                                                    className={cn(
                                                        "absolute top-1 bottom-1 rounded-md text-[10px] text-white p-1 overflow-hidden cursor-pointer hover:brightness-110 transition-all shadow-sm z-10",
                                                        booking.color
                                                    )}
                                                    style={getBookingStyle(booking)}
                                                >
                                                    <span className="font-semibold block truncate">{booking.guestName}</span>
                                                    <span className="opacity-90 block truncate">{booking.status}</span>
                                                </div>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p className="font-bold">{booking.guestName}</p>
                                                <p className="text-xs">{format(parseISO(booking.checkIn), "MMM d")} - {format(parseISO(booking.checkOut), "MMM d")}</p>
                                                <p className="text-xs capitalize">{booking.status}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                ))}
                            </div>
                        ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                </ScrollArea>
            </div>
        </div>
    );
}
