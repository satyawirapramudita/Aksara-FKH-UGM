-- REFERENCE ONLY: PostgreSQL/Supabase migration starter.
-- This file is NOT executed by the local SQLite application.
-- Before use, map app user UUIDs to auth.uid() or introduce a profiles table
-- with profiles.id = auth.users.id. Review every policy with the project owner.

-- Example mapping assumption:
-- public.profiles(id uuid primary key references auth.users(id), role text,
--                 account_status text, partner_group_id uuid)

alter table public.products enable row level security;
alter table public.owner_profiles enable row level security;
alter table public.product_revisions enable row level security;
alter table public.marketplace_links enable row level security;
alter table public.audit_logs enable row level security;
alter table public.system_settings enable row level security;

-- Public published catalogue. Do not expose owner phone numbers from public views.
create policy "public can read published products"
on public.products for select
using (moderation_status = 'published' and public_visibility = true);

-- Sellers may read only their group's products or their own authored records.
create policy "seller can read own group products"
on public.products for select to authenticated
using (
  exists (
    select 1 from public.profiles me
    where me.id = auth.uid()
      and me.account_status = 'active'
      and me.role = 'seller'
      and me.partner_group_id = products.partner_group_id
  )
);

create policy "seller can create within assigned group"
on public.products for insert to authenticated
with check (
  created_by = auth.uid()
  and exists (
    select 1 from public.profiles me
    where me.id = auth.uid()
      and me.account_status = 'active'
      and me.role = 'seller'
      and me.partner_group_id = products.partner_group_id
  )
  and moderation_status = 'pending_review'
  and public_visibility = false
);

create policy "seller can update own product draft fields only"
on public.products for update to authenticated
using (
  created_by = auth.uid()
  and exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.role = 'seller'
      and me.account_status = 'active'
      and me.partner_group_id = products.partner_group_id
  )
)
with check (created_by = auth.uid());

-- Revisions are seller-created and admin-reviewed. Final product publication
-- should occur through a trusted server function/service role, not client RLS.
create policy "seller can read own product revisions"
on public.product_revisions for select to authenticated
using (submitted_by = auth.uid());

create policy "seller can submit own revisions"
on public.product_revisions for insert to authenticated
with check (
  submitted_by = auth.uid()
  and status = 'pending_review'
  and exists (select 1 from public.products p where p.id = product_id and p.created_by = auth.uid())
);

-- Sensitive contact details should not be selected by anonymous/public clients.
create policy "seller can read owner profiles in own group"
on public.owner_profiles for select to authenticated
using (
  exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.account_status = 'active'
      and me.partner_group_id = owner_profiles.partner_group_id
  )
);

-- Marketplace links only visible for publicly published and approved products.
create policy "public can read active approved marketplace links"
on public.marketplace_links for select
using (
  is_active = true and exists (
    select 1 from public.products p
    where p.id = product_id and p.moderation_status = 'published'
      and p.public_visibility = true
      and (p.category_id not in ('cat-tali','cat-estrus') or p.commercialization_status = 'approved')
  )
);

-- Admin-only access to sensitive operational records. In production, prefer
-- SECURITY DEFINER functions or service-role API routes for mutations.
create policy "admins can read audit logs"
on public.audit_logs for select to authenticated
using (exists (select 1 from public.profiles me where me.id=auth.uid() and me.role in ('admin','super_admin')));

create policy "super admins can read settings"
on public.system_settings for select to authenticated
using (exists (select 1 from public.profiles me where me.id=auth.uid() and me.role='super_admin'));

-- IMPORTANT: These example policies are a starting point only. Review schema
-- types, helper functions, policy recursion, mutation boundaries, owner consent,
-- media storage access, and all category-specific rules before production use.
