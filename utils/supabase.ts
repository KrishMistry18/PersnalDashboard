import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string;
                    name: string;
                    avatar_url: string | null;
                    accent_color: string;
                    created_at: string;
                };
                Insert: {
                    id: string;
                    name?: string;
                    avatar_url?: string | null;
                    accent_color?: string;
                };
                Update: {
                    name?: string;
                    avatar_url?: string | null;
                    accent_color?: string;
                };
            };
            day_data: {
                Row: {
                    id: string;
                    user_id: string;
                    date: string;
                    data: Record<string, unknown>;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    user_id: string;
                    date: string;
                    data: Record<string, unknown>;
                };
                Update: {
                    data?: Record<string, unknown>;
                    updated_at?: string;
                };
            };
        };
    };
};
