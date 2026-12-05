# Premium üyelere ücretsiz kargo (sunucu tarafı)

Uygulama tarafı hazır: create-payment isteğine giriş yapmış kullanıcının anahtarı
(Authorization ve x-user-token başlıkları) ekleniyor ve sepet ekranı Premium için kargoyu 0 gösteriyor.
Sunucu da aynı kuralı uygulamazsa ödeme sayfasındaki tutar sepetten farklı çıkar. Bu yüzden
src/config.ts içindeki PREMIUM_FREE_SHIPPING şimdilik false. Sıra:

1. Supabase > Edge Functions > create-payment kodunda kargo hesabının yapıldığı yeri bul.
2. Kargo hesabından ÖNCE şunu ekle (admin = service role ile oluşturulmuş client):

   let premium = false;
   const userToken = req.headers.get('x-user-token');
   if (userToken) {
     const { data: u } = await admin.auth.getUser(userToken);
     if (u && u.user) {
       const { data: plan } = await admin
         .from('user_plans').select('plan,premium_until').eq('user_id', u.user.id).maybeSingle();
       premium = !!plan && plan.plan === 'premium' &&
         (!plan.premium_until || new Date(plan.premium_until).getTime() > Date.now());
     }
   }

3. Kargoyu şöyle yap: shipping = premium ? 0 : (mevcut hesap)
4. Fonksiyonu deploy et, sonra config.ts'de PREMIUM_FREE_SHIPPING = true yap.

create-payment kodunu bana yapıştırırsan bu değişikliği senin için hazırlarım.
