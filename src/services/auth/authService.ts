import { AuthError } from '@supabase/supabase-js';

import { supabase } from '../../lib/supabase';

export interface UserProfile {
    id: string;
    display_name: string;
    xp_total: number;
    streak_count: number;
    last_activity_date: string | null;
    timezone: string;
}

export async function getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
        .from('profiles')
        .select('id, display_name, xp_total, streak_count, last_activity_date, timezone')
        .eq('id', userId)
        .maybeSingle();

    if (error) {
        console.warn('Erro ao buscar perfil:', error.message);
        return null;
    }

    return data;
}

export async function ensureProfile(
    userId: string,
    displayName: string
): Promise<UserProfile | null> {
    const existing = await getProfile(userId);
    if (existing) return existing;

    const { data, error } = await supabase
        .from('profiles')
        .upsert(
            {
                id: userId,
                display_name: displayName,
            },
            { onConflict: 'id' }
        )
        .select('id, display_name, xp_total, streak_count, last_activity_date, timezone')
        .maybeSingle();

    if (error) {
        console.warn('Não foi possível criar/atualizar perfil:', error.message);
        return null;
    }

    return data;
}

export async function signUp(
    displayName: string,
    email: string,
    password: string
) {
    const trimmedName = displayName.trim();
    const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
            data: {
                display_name: trimmedName,
            },
        },
    });

    if (error) throw error;

    if (data.user) {
        await ensureProfile(data.user.id, trimmedName);
    }

    return data;
}

export async function signIn(
    email: string,
    password: string
) {
    const { data, error } =
        await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
        });

    if (error) throw error;

    return data;
}

export async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
}

export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();

    if (error) throw error;

    return data.user;
}

export async function resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim()
    );

    if (error) throw error;
}

export function getAuthErrorMessage(err: unknown): string {
    const message =
        err instanceof AuthError || err instanceof Error
            ? err.message.toLowerCase()
            : '';

    if (message.includes('invalid login credentials')) {
        return 'E-mail ou senha incorretos.';
    }
    if (message.includes('user already registered')) {
        return 'Este e-mail já está cadastrado.';
    }
    if (message.includes('email not confirmed')) {
        return 'Confirme seu e-mail antes de entrar.';
    }
    if (message.includes('password should be at least')) {
        return 'A senha precisa ter pelo menos 8 caracteres.';
    }
    if (message.includes('rate limit') || message.includes('security purposes')) {
        return 'Muitas tentativas seguidas. Aguarde um instante e tente novamente.';
    }
    if (message.includes('network') || message.includes('fetch')) {
        return 'Falha de conexão. Verifique sua internet e tente novamente.';
    }

    return 'Não foi possível concluir a operação. Tente novamente.';
}