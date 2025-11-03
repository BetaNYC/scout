import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { UsersService } from '../users/users.service';
import { User } from '../users/users.entity';

/**
 * This auth strategy validates JWT tokens issued by the Scout backend
 * after successful Authentik OIDC authentication.
 *
 * The backend creates these JWTs in auth.controller.ts after the OAuth
 * callback succeeds. The JWT contains the user's ID and email.
 *
 * By the time we reach the validate() function, Passport has already
 * verified the JWT signature, so we know the token is valid.
 */
@Injectable()
export class AuthentikJWTStrategy extends PassportStrategy(
  Strategy,
  'authentik-jwt',
) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.get('JWTSecret'),
      ignoreExpiration: false,
    });
  }

  /**
   * Extract user information from the decoded JWT payload.
   * The JWT was created by our backend after successful Authentik authentication.
   */
  async validate(payload: {
    userId?: string;
    sub?: string;
    id?: string;
    email?: string;
  }): Promise<User> {
    // Extract user ID from various possible fields in the JWT
    const userId = payload.userId || payload.sub || payload.id;

    if (!userId) {
      throw new Error('Invalid token: no user ID found');
    }

    // Fetch the user from the database
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new Error(`User ${userId} not found`);
    }

    return user;
  }
}
