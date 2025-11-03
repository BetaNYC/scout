import { config } from 'dotenv';
config(); // Load .env file before anything else

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PortalSyncService } from './portal-sync/portal-sync.service';
const session = require('express-session');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Add session middleware for OIDC authentication
  app.use(
    session({
      secret: process.env.JWTSecret || 'fallback-secret',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: false, // Set to true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      },
    }),
  );
  
  app.get(PortalSyncService).subscribeToShutdown(() => app.close());
  await app.listen(5000);
}
bootstrap();
