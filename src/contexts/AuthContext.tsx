import {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import { AppState, Platform } from 'react-native';

import { User } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';
import {
    ensureProfile,
    getProfile,
    UserProfile,
} from '../services/auth/authService';
import { fetchRemoteProgress } from '../services/progress/progressService';
import { useContentStore } from '../store/content-store';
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

    const switchUser = useProgressStore((s) => s.switchUser);
    const syncFromProfile = useProgressStore((s) => s.syncFromProfile);
    const flushPendingSyncs = useProgressStore((s) => s.flushPendingSyncs);
    const hydrateFromRemote = useProgressStore((s) => s.hydrateFromRemote);
    const loadCatalog = useContentStore((s) => s.loadCatalog);
    const clearCatalogMemory = useContentStore((s) => s.clearCatalogMemory);

    const mountedRef = useRef(true);
    const authSeqRef = useRef(0);
    const currentUserIdRef = useRef<string | null>(null);
    const initializedRef = useRef(false);

    const loadUserProfile = useCallback(
        async (currentUser: User, expectedSeq: number) => {
            const fallbackName =
                (currentUser.user_metadata?.display_name as string | undefined) ||
                currentUser.email?.split('@')[0] ||
                'Estudante';

            const termsAcceptedAt = currentUser.user_metadata?.terms_accepted_at as
                | string
                | undefined;

            let data = await getProfile(currentUser.id);
            if (!data) {
                data = await ensureProfile(
                    currentUser.id,
                    fallbackName,
                    termsAcceptedAt
                );
            }

            if (
                !mountedRef.current ||
                expectedSeq !== authSeqRef.current ||
                currentUserIdRef.current !== currentUser.id
            ) {
                return;
            }

            if (data) {
                setProfile(data);
                syncFromProfile(data);
            } else {
                syncFromProfile({
                    id: currentUser.id,
                    display_name: fallbackName,
                });
            }

            try {
                await flushPendingSyncs();
                const catalogModules = await loadCatalog();
                if (
                    !mountedRef.current ||
                    expectedSeq !== authSeqRef.current ||
                    currentUserIdRef.current !== currentUser.id
                ) {
                    return;
                }

                const remote = await fetchRemoteProgress(
                    currentUser.id,
                    catalogModules
                );
                if (
                    !mountedRef.current ||
                    expectedSeq !== authSeqRef.current ||
                    currentUserIdRef.current !== currentUser.id
                ) {
                    return;
                }

                hydrateFromRemote(remote);
            } catch (err) {
                console.warn('Sincronização remota adiada (modo local ativo):', err);
            }
        },
        [flushPendingSyncs, hydrateFromRemote, loadCatalog, syncFromProfile]
    );

    const applySession = useCallback(
        async (
            sessionUser: User | null,
            options?: { forceProfileReload?: boolean }
        ) => {
            if (!sessionUser) {
                const seq = ++authSeqRef.current;
                currentUserIdRef.current = null;
                initializedRef.current = true;
                setUser(null);
                setProfile(null);
                clearCatalogMemory();
                await switchUser(null);
                if (mountedRef.current && seq === authSeqRef.current) {
                    setLoading(false);
                }
                return;
            }

            const sameActiveUser =
                initializedRef.current &&
                currentUserIdRef.current === sessionUser.id;

            if (sameActiveUser) {
                setUser(sessionUser);
                await switchUser(sessionUser.id);
                void loadCatalog();
                if (options?.forceProfileReload) {
                    await loadUserProfile(sessionUser, authSeqRef.current);
                }
                return;
            }

            const seq = ++authSeqRef.current;
            currentUserIdRef.current = sessionUser.id;
            initializedRef.current = true;

            setLoading(true);
            setProfile(null);
            setUser(sessionUser);

            // Catálogo em segundo plano: a Trilha mostra o próprio carregamento,
            // então a splash não fica presa esperando a rede.
            void loadCatalog();

            try {
                await switchUser(sessionUser.id);
                if (!mountedRef.current || seq !== authSeqRef.current) return;
                await loadUserProfile(sessionUser, seq);
            } finally {
                if (mountedRef.current && seq === authSeqRef.current) {
                    setLoading(false);
                }
            }
        },
        [clearCatalogMemory, loadCatalog, loadUserProfile, switchUser]
    );

    const refreshProfile = useCallback(async () => {
        if (!user) return;
        await switchUser(user.id);
        await loadUserProfile(user, authSeqRef.current);
    }, [loadUserProfile, switchUser, user]);

    useEffect(() => {
        mountedRef.current = true;

        supabase.auth
            .getSession()
            .then(({ data: { session }, error }) => {
                if (!mountedRef.current) return;
                const sessionUser = error ? null : (session?.user ?? null);
                return applySession(sessionUser);
            })
            .catch(() => {
                if (mountedRef.current) {
                    void applySession(null);
                }
            });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (!mountedRef.current) return;
            const sessionUser = session?.user ?? null;
            void applySession(sessionUser, {
                forceProfileReload: event === 'USER_UPDATED',
            });
        });

        return () => {
            mountedRef.current = false;
            subscription.unsubscribe();
        };
    }, [applySession]);

    useEffect(() => {
        if (Platform.OS === 'web') return;
        const sub = AppState.addEventListener('change', (nextState) => {
            if (nextState === 'active' && currentUserIdRef.current) {
                void flushPendingSyncs();
            }
        });
        return () => sub.remove();
    }, [flushPendingSyncs]);

    return (
        <AuthContext.Provider value={{ user, profile, loading, refreshProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}