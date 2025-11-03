import {
  ExecutionContext,
  Injectable,
  createParamDecorator,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { AuthGuard } from '@nestjs/passport';

/**
 * This auth guard applies multiple auth strategies:
 * - AuthentikJWTStrategy (for users authenticated via Authentik OIDC)
 * - AzureADStrategy (legacy - for Azure AD B2C users)
 * - FakeJWTStrategy (for development with fake auth enabled)
 *
 * All strategies validate the request's token to determine if a user is authenticated.
 * They are tried in order, and the first one that succeeds will be used.
 */
@Injectable()
export class ScoutAuthGuard extends AuthGuard([
  'authentik-jwt',
  'azure-ad',
  'fake-jwt',
]) {
  /**
   * We need to override the `getRequest()` method in order
   * to use the AuthGuard with GraphQL. This is taken straight
   * from the NestJS docs:
   * https://docs.nestjs.com/security/authentication#graphql
   */
  getRequest(context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    return ctx.getContext().req;
  }
}

/**
 * To get the current authenticated user in a GraphQL resolver we
 * have to define a @CurrentUser() decorator.
 * This is taken straight from the NestJS docs:
 * https://docs.nestjs.com/security/authentication#graphql
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const ctx = GqlExecutionContext.create(context);
    return ctx.getContext().req.user;
  },
);
