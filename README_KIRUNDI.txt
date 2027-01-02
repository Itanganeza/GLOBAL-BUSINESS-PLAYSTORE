AI GLOBAL BUSINESS — SHARED MARKETPLACE + ANDROID AAB

IBIRIMWO
- Dashboard, Supabase login na private workspace biragumaho.
- Marketplace rusangi: umuntu wese ashobora kubona listings ziri active, mbere yo kwinjira muri konti.
- Umudandaza ashobora guhindura canke gukuraho listings ziwe gusa. Supabase RLS ni yo igenzura uburenganzira.
- Umudandaza ashobora guhindura product mu form ya Products, hanyuma igahita isubirwamwo kuri marketplace igihe yinjiye.
- Abaguzi bishura abadandaza ubwabo. Commission ya 5% irakurikiranwa gusa; iyi verisiyo ntirakira canke ngo yohereze amafaranga.

1) SUPABASE — KORA IBI RIMWE GUSA
1. Injira muri project yawe ya Supabase yakera.
2. Fungura SQL Editor > New query.
3. Muri iyi ZIP fungura supabase_marketplace_migration.sql, ukopiye ivyanditswe vyose muri SQL Editor.
4. Kanda Run. Iyi migration yongeramwo table gb_marketplace_listings na RLS policies; ntisiba profiles, orders, commissions canke gb_workspaces.
5. Subira muri AI GLOBAL BUSINESS. Injira muri konti yawe, fungura Products / Marketplace, wongere ushireho listings ukoresheje Publish / Update My Listings.

2) GUSHIRA FILES KURI GITHUB
1. Fungura repository: Itanganeza/GLOBAL-BUSINESS.
2. Shira IBIRI MURI IYI ZIP ku rwego rwo hejuru rwa repository (root), aho README.md iri. Ntushire ZIP yose muri folder.
3. Menya neza ko .github/workflows/main.yml iri muri iyo nzira nyayo.
4. Ntushiremo .jks, passwords, canke service-role key.

3) GUSHIRA ACTIONS SECRETS (BIRAKENEWE KUGIRA AAB ISINYWE)
Muri GitHub repository: Settings > Secrets and variables > Actions > New repository secret.
Kora izi secrets zitatu zisabwa zifise aya mazina nyayo:
- ANDROID_KEYSTORE_BASE64
- ANDROID_KEYSTORE_PASSWORD
- ANDROID_KEY_ALIAS

Niba password y'private key itandukanye na password ya keystore, wongereko secret ANDROID_KEY_PASSWORD. Niba zihuye, iyo secret ntikenewe.

Koresha values ziri muri dosiye zawe bwite ANDROID_KEYSTORE_BASE64.txt na GLOBAL_BUSINESS_SIGNING_CREDENTIALS.txt. Ntuzishire muri repository, ntuzisangize abandi, kandi ntuzandike passwords muri chat.

4) KUBAKA AAB
1. Fungura tab Actions muri GitHub.
2. Hitamwo “AI GLOBAL BUSINESS Android Build AAB”.
3. Kanda Run workflow, hitamwo branch main, hanyuma wemeze Run workflow.
4. Rindira workflow irangire. Iyo yerekanye green Success, fungura run maze ukure artifact yitwa global-business-play-store-aab. Muri yo ni app-release.aab.

ICITONDERWA C'UKURI
- Iyi package irimwo main.yml ikora checkout, igashiraho Android project ya Capacitor, ikagenzura signing key, yubake AAB, hanyuma igerageze ko yasinywe.
- AAB ntishobora kwemezwa ko yamaze kuboneka gushika GitHub Actions irangiye neza. Netlify ntihindurwa n'iyi ZIP yonyene; deployment ya Netlify ni igikorwa gitandukanye.
- App ID: com.globalbusiness.app
