AI GLOBAL BUSINESS — SHARED MARKETPLACE + ANDROID AAB

See README_KIRUNDI.txt for the full setup instructions in Kirundi.

The package keeps the existing Supabase login and private workspace, adds a public worldwide marketplace, and restricts listing changes/deletions to the authenticated seller who owns each row through Supabase Row Level Security. GitHub Actions generates the Capacitor Android project and builds a signed Play Store AAB when the upload keystore secrets are configured. If the private-key password equals the keystore password, `ANDROID_KEY_PASSWORD` can be omitted; otherwise configure it separately.

Payments remain direct between buyers and sellers. The 5% platform commission is tracking-only; this package does not collect or settle funds.
