import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://xeouhytxhnsezgvybnmx.supabase.co';
const supabaseKey = 'sb_publishable_k7hQki8bheLDDqhpIO-roQ_k61pVwu6';

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Checks the database connection status
 */
export const checkDbConnection = async () => {
    try {
        const { data, error } = await supabase.from('profiles').select('count', { count: 'exact', head: true });
        if (error) throw error;
        return true;
    } catch (e) {
        console.warn("Veritabanı bağlantısı kuruldu ancak tablo yapısı henüz oluşturulmamış olabilir.", e);
        return false;
    }
};