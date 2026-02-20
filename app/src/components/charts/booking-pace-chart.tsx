import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface PaceData {
    date: string;
    currentYear: number;
    lastYear: number;
}

interface BookingPaceChartProps {
    data: PaceData[];
}

export function BookingPaceChart({ data }: BookingPaceChartProps) {
    return (
        <Card className="col-span-2">
            <CardHeader>
                <CardTitle>Booking Pace (OTB)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={data}
                            margin={{
                                top: 5,
                                right: 30,
                                left: 20,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis
                                dataKey="date"
                                tickFormatter={(value) => new Date(value).toLocaleDateString("en-US", { month: "short" })}
                                className="text-xs text-muted-foreground"
                            />
                            <YAxis
                                tickFormatter={(value) => `$${value / 1000}k`}
                                className="text-xs text-muted-foreground"
                            />
                            <Tooltip
                                formatter={(value: number) => formatCurrency(value)}
                                contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0" }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="currentYear" name="Current Year" stroke="#3b82f6" activeDot={{ r: 8 }} strokeWidth={2} />
                            <Line type="monotone" dataKey="lastYear" name="Last Year" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
