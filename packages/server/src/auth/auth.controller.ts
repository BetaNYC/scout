import { Controller, UseGuards, Request, Post, Get, Res, Query } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { FakeLocalAuthGuard } from "./fake-local-auth.guard";
import { AuthGuard } from "@nestjs/passport";
import { Response } from "express";
import { ConfigService } from "../config/config.service";
import { UsersService } from "../users/users.service";
import axios from "axios";

/**
 * Manages REST endpoints for our fake auth flow to be used in
 * local development and OIDC authentication for production.
 */
@Controller("auth")
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
    private usersService: UsersService,
  ) {}

  @UseGuards(FakeLocalAuthGuard)
  @Post("login")
  async login(@Request() req: any) {
    const { email } = req.body;
    return this.authService.fakeLogin(email);
  }

  @Post("register")
  async register(@Request() req: any) {
    const { email, firstName, lastName } = req.body;
    return this.authService.fakeRegister(email, firstName, lastName);
  }

  @Get("oidc")
  @UseGuards(AuthGuard("oidc"))
  async oidcAuth() {
    // This route initiates OIDC authentication
  }

  @Get("callback")
  async oidcCallback(@Query() query: any, @Res() res: Response) {
    try {
      console.log("=== OIDC Callback Debug ===");
      console.log("Query parameters:", query);
      
      if (query.error) {
        console.error("OIDC Error in callback:", query.error);
        return res.status(400).json({ 
          error: "OIDC callback error", 
          details: query.error_description || query.error 
        });
      }
      
      if (!query.code) {
        console.error("OIDC Callback - No authorization code received");
        return res.status(400).json({ error: "No authorization code received" });
      }
      
      console.log("OIDC Callback - Starting token exchange...");
      
      const tokenUrl = this.configService.get("SCOUT_SERVER_OIDC_TOKEN_URL");
      const clientId = this.configService.get("SCOUT_SERVER_OIDC_CLIENT_ID");
      const clientSecret = this.configService.get("SCOUT_SERVER_OIDC_CLIENT_SECRET");
      const redirectUri = this.configService.get("SCOUT_SERVER_OIDC_CALLBACK_URL");
      
      console.log("Token exchange parameters:", {
        tokenUrl,
        clientId,
        redirectUri,
        code: query.code.substring(0, 10) + "...",
        clientSecretPresent: !!clientSecret
      });
      
      const tokenData = {
        grant_type: "authorization_code",
        client_id: clientId,
        client_secret: clientSecret,
        code: query.code,
        redirect_uri: redirectUri,
      };
      
      console.log("Sending token exchange request...");
      
      // Exchange authorization code for access token
      const tokenResponse = await axios.post(
        tokenUrl,
        new URLSearchParams(tokenData),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );
      
      console.log("Token exchange successful");
      const { access_token } = tokenResponse.data;
      
      if (!access_token) {
        console.error("No access token received");
        return res.status(500).json({ error: "No access token received from OIDC provider" });
      }
      
      // Get user info using access token
      const userInfoResponse = await axios.get(
        this.configService.get("SCOUT_SERVER_OIDC_USERINFO_URL"),
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        }
      );
      
      console.log("User info retrieved:", userInfoResponse.data);
      
      const userInfo = userInfoResponse.data;
      const userId = userInfo.sub || userInfo.id;
      
      // Find or create user
      let user = await this.usersService.findById(userId);
      if (!user) {
        console.log("Creating new user for:", userId);
        user = await this.usersService.createUser({
          id: userId,
          email: userInfo.email || "",
          identityProvider: "authentik",
          givenName: userInfo.given_name || userInfo.name?.split(" ")[0] || "",
          familyName: userInfo.family_name || userInfo.name?.split(" ")[1] || "",
        });
      } else {
        console.log("Found existing user:", user.id);
      }
      
      // Generate JWT token
      const token = this.authService.generateJWT(user);
      console.log("Generated JWT for user:", user.id);
      
      // Redirect to frontend with token
      res.redirect("/?token=" + token);
      
    } catch (error) {
      console.error("OIDC Callback Error:", error);
      console.error("Error details:", error.response?.data || error.message);
      res.status(500).json({ 
        error: "Authentication callback failed", 
        details: error.response?.data || error.message 
      });
    }
  }
}
