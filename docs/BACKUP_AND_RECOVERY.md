# Backup, Recovery & Database Migrations

## 1. Recovery Objectives
* **Recovery Point Objective (RPO)**: `≤ 24 hours` (daily automated database snapshots in Supabase).
* **Recovery Time Objective (RTO)**: `≤ 4 hours` (re-provisioning Render backend / Vercel frontend from `main` + restoring Supabase snapshot).

---

## 2. Automated Backups & Restoration
1. **Database (Supabase PostgreSQL)**:
   - Supabase Free/Pro tiers run daily automated backups (Pro includes Point-in-Time Recovery).
   - For manual snapshots before major schema/data changes:
     ```bash
     pg_dump "$SUPABASE_DB_URL" --no-owner --no-acl -F c -f nua_backup_$(date +%F).dump
     ```
   - To restore:
     ```bash
     pg_restore --clean --if-exists --no-owner -d "$SUPABASE_DB_URL" nua_backup_YYYY-MM-DD.dump
     ```
2. **Media Storage (`nua-photos` bucket)**:
   - Static fallback assets are version-controlled in `frontend/src/assets/` (WebP).
   - Uploaded event/committee images live in Supabase Storage (`nua-photos`); periodically export or sync via Supabase Storage CLI/dashboard if required.
3. **Application Code & Hosting**:
   - Source code is version-controlled on GitHub (`main`).
   - Vercel (frontend) and Render (backend) support instant one-click rollback to any previous deployment.

---

## 3. Contact Messages Table Migration (Phase 3)
Run the following SQL in the **Supabase SQL Editor** to enable persistent storage for `POST /api/contact`:

```sql
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Allow backend service_role full access
GRANT ALL ON TABLE public.contact_messages TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.contact_messages_id_seq TO service_role;
```
