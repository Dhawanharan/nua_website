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

---

## 4. Social Media Posts & Audit Log Table Migration
Run the following SQL in the **Supabase SQL Editor** to enable `/admin/social-posts` publishing, scheduling, 7-day media cleanup, and audit logs:

```sql
CREATE TABLE IF NOT EXISTS public.social_posts (
  id BIGSERIAL PRIMARY KEY,
  caption TEXT NOT NULL,
  image_url TEXT,
  image_path TEXT,
  image_deleted_at TIMESTAMPTZ,
  platforms JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(30) NOT NULL DEFAULT 'draft',
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  publish_results JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_social_posts_status_scheduled
  ON public.social_posts (status, scheduled_at);

ALTER TABLE public.social_posts ENABLE ROW LEVEL SECURITY;

GRANT ALL ON TABLE public.social_posts TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.social_posts_id_seq TO service_role;
```

---

## 5. Association Documents Table Migration (Compressed Reports, Budgets & Proposals)
Run the following SQL in the **Supabase SQL Editor** to store editable Report, Budget, and Proposal templates in gzip-compressed format:

```sql
CREATE TABLE IF NOT EXISTS public.association_documents (
  id BIGSERIAL PRIMARY KEY,
  doc_type VARCHAR(20) NOT NULL CHECK (doc_type IN ('report', 'budget', 'proposal')),
  title VARCHAR(200) NOT NULL,
  doc_date VARCHAR(60) DEFAULT '',
  compressed_payload TEXT NOT NULL,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_association_documents_type_updated
  ON public.association_documents (doc_type, updated_at DESC);

ALTER TABLE public.association_documents ENABLE ROW LEVEL SECURITY;

GRANT ALL ON TABLE public.association_documents TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.association_documents_id_seq TO service_role;
```
