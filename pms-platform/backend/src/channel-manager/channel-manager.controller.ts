import {
    Controller,
    Get,
    Post,
    Delete,
    Param,
    Body,
    Query,
} from '@nestjs/common';
import { ChannelManagerService } from './channel-manager.service';

@Controller('channel-manager')
export class ChannelManagerController {
    constructor(private readonly channelManagerService: ChannelManagerService) { }

    @Get('channels')
    getAvailableChannels() {
        return this.channelManagerService.getAvailableChannels();
    }

    @Get('connections')
    getConnections(@Query('tenantId') tenantId: string) {
        return this.channelManagerService.getConnections(tenantId);
    }

    @Post('connect')
    connect(
        @Body()
        body: {
            tenantId: string;
            propertyId: string;
            channelName: string;
            credentials: Record<string, string>;
        },
    ) {
        return this.channelManagerService.connect(
            body.tenantId,
            body.propertyId,
            body.channelName,
            body.credentials,
        );
    }

    @Delete('connections/:id')
    disconnect(@Param('id') id: string) {
        return this.channelManagerService.disconnect(id);
    }

    @Post('connections/:id/sync')
    sync(@Param('id') id: string) {
        return this.channelManagerService.sync(id);
    }
}
