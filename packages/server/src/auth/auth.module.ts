import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { FakeLocalStrategy } from './fake-local.strategy';
import { UsersModule } from '../users/users.module';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '../config/config.module';
import { ConfigService } from '../config/config.service';
import { FakeJWTStrategy } from './fake-jwt.strategy';
import { OIDCStrategy } from './oidc.strategy';
import { AuthentikJWTStrategy } from './authentik-jwt.strategy';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        // JWT token used for both fake auth and OIDC authentication
        secret: configService.get('JWTSecret'),
        signOptions: { expiresIn: '50d' },
      }),
      inject: [ConfigService],
    }),
    PassportModule,
    ConfigModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    FakeLocalStrategy,
    FakeJWTStrategy,
    OIDCStrategy,
    AuthentikJWTStrategy,
  ],
  exports: [AuthService],
})
export class AuthModule {}
