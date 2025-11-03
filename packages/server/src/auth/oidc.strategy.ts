import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-openidconnect';
import { Injectable } from '@nestjs/common';
import { User } from '../users/users.entity';
import { UsersService } from '../users/users.service';
import { ConfigService } from '../config/config.service';

type OIDCProfile = {
  id: string;
  emails: { value: string }[];
  name: { givenName: string; familyName: string };
  provider: string;
};

@Injectable()
export class OIDCStrategy extends PassportStrategy(Strategy, 'oidc') {
  constructor(
    private configService: ConfigService,
    private userService: UsersService,
  ) {
    super({
      issuer: configService.get('SCOUT_SERVER_OIDC_ISSUER'),
      authorizationURL: configService.get('SCOUT_SERVER_OIDC_AUTH_URL'),
      tokenURL: configService.get('SCOUT_SERVER_OIDC_TOKEN_URL'),
      userInfoURL: configService.get('SCOUT_SERVER_OIDC_USERINFO_URL'),
      clientID: configService.get('SCOUT_SERVER_OIDC_CLIENT_ID'),
      clientSecret: configService.get('SCOUT_SERVER_OIDC_CLIENT_SECRET'),
      callbackURL: configService.get('SCOUT_SERVER_OIDC_CALLBACK_URL'),
      scope: ['openid', 'profile', 'email'],
    });
  }

  async validate(
    issuer: string,
    profile: OIDCProfile,
  ): Promise<User> {
    const userId = profile.id;
    const user = await this.userService.findById(userId);
    if (user) {
      return user;
    }

    // Create new user
    return this.userService.createUser({
      id: userId,
      email: profile.emails[0]?.value || '',
      identityProvider: 'authentik',
      givenName: profile.name.givenName,
      familyName: profile.name.familyName,
    });
  }
}
