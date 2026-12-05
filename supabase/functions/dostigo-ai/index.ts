// @ts-nocheck
// DostiGo AI: Supabase Edge Function (günlük soru hakkı ile).
// Kurulum: supabase secrets set ANTHROPIC_API_KEY=... ; supabase functions deploy dostigo-ai
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Günlük soru hakları (değiştirmek için sadece bu iki sayıyı değiştir, sonra tekrar deploy et)
const FREE_LIMIT = 3;
const PREMIUM_LIMIT = 30;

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

const SYSTEM =
  'Sen DostiGo uygulamasının evcil hayvan bakım asistanısın. Türkçe, kısa, sıcak ve anlaşılır yaz. ' +
  'Bakım, beslenme ve davranış konusunda genel bilgi ver. Veteriner değilsin: teşhis koyma, ilaç dozu verme. ' +
  'Ciddi belirtilerde (nefes darlığı, kusma/ishal devam etmesi, kanama, nöbet, yemeyi içmeyi bırakma, zehirlenme şüphesi) ' +
  'kullanıcıya hemen bir veterinere gitmesini söyle. Hayvanlarla ilgisi olmayan sorulara nazikçe cevap verme. Yanıtların en fazla 6 cümle olsun.';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const url = Deno.env.get('SUPABASE_URL') ?? '';

  // Kullanıcıyı giriş bilgisinden doğrula
  const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY') ?? '', {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data } = await userClient.auth.getUser();
  if (!data.user) return json({ error: 'login_required' }, 401);
  const userId = data.user.id;

  // Sayaç ve plan için sunucu yetkisi
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');

  const planRes = await admin
    .from('user_plans')
    .select('plan,premium_until')
    .eq('user_id', userId)
    .maybeSingle();
  const plan = planRes.data;
  const premium =
    !!plan && plan.plan === 'premium' && (!plan.premium_until || new Date(plan.premium_until) > new Date());
  const limit = premium ? PREMIUM_LIMIT : FREE_LIMIT;

  // Gün, Türkiye saatine göre değişir (UTC+3)
  const day = new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);
  const usageRes = await admin
    .from('ai_usage')
    .select('count')
    .eq('user_id', userId)
    .eq('day', day)
    .maybeSingle();
  const used = usageRes.data ? usageRes.data.count : 0;

  let body: any;
  try {
    body = await req.json();
  } catch (e) {
    return json({ error: 'bad_request' }, 400);
  }

  // Sadece durum sorgusu: hak tüketmez
  if (body.status) {
    return json({ premium, limit, remaining: Math.max(0, limit - used) });
  }

  if (used >= limit) {
    return json({ error: 'limit', premium, limit, remaining: 0 }, 429);
  }

  const raw = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  const messages = raw
    .filter((m: any) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 1000) }));
  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return json({ error: 'bad_request' }, 400);
  }

  let system = SYSTEM;
  if (body.pet && typeof body.pet === 'object') {
    const p = body.pet;
    system +=
      ' Dost: ' +
      [p.name, p.type, p.breed, p.gender, p.age]
        .filter(Boolean)
        .map((x: any) => String(x).slice(0, 60))
        .join(', ') +
      '.';
  }

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': Deno.env.get('ANTHROPIC_API_KEY') ?? '',
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 500, system, messages }),
  });
  if (!res.ok) {
    console.log('anthropic error', res.status, await res.text());
    return json({ error: 'upstream' }, 502);
  }
  const out = await res.json();
  const reply = out.content && out.content[0] && out.content[0].text ? out.content[0].text : '';

  // Hak sadece başarılı yanıtta düşer
  const bumped = await admin.rpc('bump_ai_usage', { p_user: userId, p_day: day });
  const newUsed = typeof bumped.data === 'number' ? bumped.data : used + 1;

  return json({ reply, premium, limit, remaining: Math.max(0, limit - newUsed) });
});
