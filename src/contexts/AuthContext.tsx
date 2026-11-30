import {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

import { User } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';
import {
    ensureProfile,
    getProfile,
    UserProfile,
} from '../services/auth/authService';
import { useProgressStore } from '../store/progress-store';

interface AuthContextData {
    user: User | null;
    profile: UserProfile | null;
    loading: boolean;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>(
    {} as AuthContextData
);

interface Props {
    children: ReactNode;
}

export function AuthProvider({ children }: Props) {
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const syncFromProfile = useProgressStore((s) => s.syncFromProfile);

    const loadUserProfile = useCallback(
        async (currentUser: User | null) => {
            if (!currentUser) {
                setProfile(null);
                return;
            }

            const fallbackName =
                (currentUser.user_metadata?.display_name as string | undefined) ||
                currentUser.email?.split('@')[0] ||
                'Estudante';

            let data = await getProfile(currentUser.id);
            if (!data) {
                data = await ensureProfile(currentUser.id, fallbackName);
            }

            if (data) {
                setProfile(data);
                syncFromProfile(data);
            } else {
                syncFromProfile({ display_name: fallbackName });
            }
        },
        [syncFromProfile]
    );

    const refreshProfile = useCallback(async () => {
        await loadUserProfile(user);
    }, [loadUserProfile, user]);

    useEffect(() => {
        let mounted = true;

        supabase.auth
            .getSession()
            .then(async ({ data: { session }, error }) => {
                if (!mounted) return;
                const sessionUser = error ? null : (session?.user ?? null);
                setUser(sessionUser);
                await loadUserProfile(sessionUser);
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            const sessionUser = session?.user ?? null;
            setUser(sessionUser);
            loadUserProfile(sessionUser);
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, [loadUserProfile]);

    return (
        <AuthContext.Provider value={{ user, profile, loading, refreshProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}