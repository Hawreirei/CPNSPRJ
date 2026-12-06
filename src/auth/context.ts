import { createContext, useContext } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { Profile } from './plan';

export interface AuthState {
  /** False until the stored session has been read. */
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  /** A subscription that is active now. */
  paid: boolean;
  /** The app may be used: a subscription or a trial not yet over. False only once the profile says so. */
  access: boolean;
  refreshProfile: () => Promise<Profile | null>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthState>({
  ready: true,
  session: null,
  profile: null,
  paid: false,
  access: true,
  refreshProfile: async () => null,
  signOut: async () => undefined,
});

export const useAuth = () => useContext(AuthContext);
