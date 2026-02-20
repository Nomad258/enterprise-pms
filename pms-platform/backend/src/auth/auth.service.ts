import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findByEmail(email);
        if (
            user &&
            user.passwordHash &&
            (await bcrypt.compare(pass, user.passwordHash))
        ) {
            const { passwordHash, ...result } = user;
            return result;
        }
        return null;
    }

    async login(user: any) {
        const payload = {
            email: user.email,
            sub: user.id,
            tenantId: user.tenantId,
        };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                permissions: ['*'], // Mock permissions for now
                avatar: user.avatar,
            },
            tenant: {
                id: user.tenantId,
                name: 'Demo Tenant', // Mock tenant name
            },
        };
    }

    async register(createUserDto: any) {
        const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
        const user = await this.usersService.create({
            ...createUserDto,
            passwordHash: hashedPassword,
        });
        const { passwordHash, ...result } = user;
        return result;
    }
}
