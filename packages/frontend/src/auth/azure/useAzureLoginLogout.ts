import { useCallback } from 'react';

/**
 * Stub version of Azure login/logout hook - Azure authentication has been migrated to Authentik
 * This hook is kept for compatibility during the migration process
 *
 * You shouldn't use this hook directly. Instead, use the new OIDC auth system
 * which replaces this functionality.
 */

// Stub AuthenticationResult type 
interface AuthenticationResult {
  accessToken: string;
}

export default function useAzureLoginLogout(): {
  triggerLoginFlow: () => Promise<AuthenticationResult>;
  triggerLogoutFlow: () => Promise<void>;
} {
  const triggerLoginFlow = useCallback(
    async (): Promise<AuthenticationResult> => {
      // Stub implementation - Azure auth no longer used
      return Promise.reject(new Error('Azure authentication no longer supported - use OIDC/Authentik'));
    },
    [],
  );

  const triggerLogoutFlow = useCallback(
    async (): Promise<void> => {
      // Stub implementation - Azure auth no longer used
      return Promise.reject(new Error('Azure authentication no longer supported - use OIDC/Authentik'));
    },
    [],
  );

  return { triggerLoginFlow, triggerLogoutFlow };
}
