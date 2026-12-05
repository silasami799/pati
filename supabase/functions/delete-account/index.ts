// @ts-nocheck
// DostiGo: kullanıcının kendi hesabını silmesi (Play Store zorunluluğu).
// Deploy: Supabase panelinde Edge Functions > Deploy a new function > ad: delete-account
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data } = await userClient.auth.getUser();
  if (!data.user) return json({ error: 'login_required' }, 401);

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
  // user_plans ve ai_usage tabloları "on delete cascade" ile birlikte silinir.
  const res = await admin.auth.admin.deleteUser(data.user.id);
  if (res.error) {
    console.log('delete user error', res.error.message);
    return json({ error: 'failed' }, 500);
  }
  return json({ ok: true });
});
