export const mockChannels = [
    { id: "booking_com", name: "Booking.com", status: "connected", lastSync: "2024-01-15T14:30:00Z" },
    { id: "airbnb", name: "Airbnb", status: "connected", lastSync: "2024-01-15T14:25:00Z" },
    { id: "expedia", name: "Expedia", status: "disconnected", lastSync: null },
];

export const mockRoomMappings = [
    { pmsRoomType: "Standard King", channelCode: "KNG-STD", channelName: "King Room with View" },
    { pmsRoomType: "Standard Double", channelCode: "DBL-STD", channelName: "Standard Double Room" },
    { pmsRoomType: "Deluxe Suite", channelCode: "STE-DLX", channelName: "Deluxe Suite" },
];

export const mockSyncEvents = [
    { id: 1, type: "inventory", channel: "Booking.com", status: "success", details: "Updated availability for 3 room types", timestamp: "2024-01-15T14:30:00Z" },
    { id: 2, type: "rate", channel: "Airbnb", status: "success", details: "Pushed new rates for Feb 2024", timestamp: "2024-01-15T14:25:00Z" },
    { id: 3, type: "reservation", channel: "Booking.com", status: "success", details: "New booking #DTH-2024-0006", timestamp: "2024-01-15T14:15:00Z" },
    { id: 4, type: "inventory", channel: "Expedia", status: "failed", details: "Connection timeout", timestamp: "2024-01-15T14:00:00Z" },
];
