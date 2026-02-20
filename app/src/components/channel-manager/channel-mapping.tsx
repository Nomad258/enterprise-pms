import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Link2 } from "lucide-react";

interface MappingProps {
    mappings: { pmsRoomType: string; channelCode: string; channelName: string }[];
}

export function ChannelMapping({ mappings }: MappingProps) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Room Type Mapping</h3>
                <Button variant="outline" size="sm">
                    <Link2 className="mr-2 h-4 w-4" />
                    Auto-Map
                </Button>
            </div>
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>PMS Room Type</TableHead>
                            <TableHead>Channel Room Name</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {mappings.map((mapping, index) => (
                            <TableRow key={index}>
                                <TableCell className="font-medium">{mapping.pmsRoomType}</TableCell>
                                <TableCell>
                                    <Select defaultValue={mapping.channelCode}>
                                        <SelectTrigger className="w-[280px]">
                                            <SelectValue placeholder="Select channel room" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={mapping.channelCode}>{mapping.channelName}</SelectItem>
                                            <SelectItem value="unmapped">Unmapped</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </TableCell>
                                <TableCell>
                                    <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-green-100 text-green-800">
                                        Mapped
                                    </span>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm">Unmap</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
