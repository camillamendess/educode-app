import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from 'react';

import { User } from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';

interface AuthContextData {
    user: User | null;
    loading: boolean;
}

const AuthContext = createContext<AuthContextData>(
    {} as AuthContextData
);

interface Props {
    children: ReactNode;
}

export function AuthProvider({ children }: Props) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getUser()
            .then(({ data, error }) => {
                setUser(error ? null : data.user);
            })
            .finally(() => setLoading(false));

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null);
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}