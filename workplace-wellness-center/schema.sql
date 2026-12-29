-- Initial schema starter only. Review with a security engineer before production.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user' check (role in ('user','expert','moderator','admin','institution')),
  country_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expert_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  headline text,
  biography text,
  expertise text[] not null default '{}',
  experience_years integer check (experience_years >= 0),
  verification_status text not null default 'pending' check (verification_status in ('pending','in_review','verified','rejected','suspended')),
  identity_verified boolean not null default false,
  credential_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.expert_verifications (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references public.expert_profiles(id) on delete cascade,
  verification_type text not null,
  status text not null default 'pending',
  reviewer_id uuid references public.profiles(id),
  reviewed_at timestamptz,
  notes_private text,
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  price_cents integer not null check (price_cents >= 0),
  currency char(3) not null default 'USD',
  duration_minutes integer,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.intakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  concern_category text not null,
  career_stage text,
  summary text,
  consent_version text not null,
  status text not null default 'submitted' check (status in ('submitted','triaged','matched','closed','referred')),
  created_at timestamptz not null default now()
);

create table if not exists public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references public.expert_profiles(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'available' check (status in ('available','held','booked','blocked')),
  check (ends_at > starts_at)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  expert_id uuid references public.expert_profiles(id),
  service_id uuid not null references public.services(id),
  intake_id uuid references public.intakes(id),
  slot_id uuid references public.availability_slots(id),
  status text not null default 'requested' check (status in ('requested','pending_payment','confirmed','completed','cancelled','refunded','no_show')),
  starts_at timestamptz,
  ends_at timestamptz,
  meeting_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null,
  provider_payment_id text unique,
  amount_cents integer not null check (amount_cents >= 0),
  currency char(3) not null default 'USD',
  status text not null default 'created' check (status in ('created','pending','paid','failed','refunded')),
  created_at timestamptz not null default now()
);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id),
  amount_cents integer not null check (amount_cents >= 0),
  reason text,
  status text not null default 'requested',
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  access_type text not null default 'free' check (access_type in ('free','paid','sponsored')),
  price_cents integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  content jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  module_id uuid not null references public.course_modules(id) on delete cascade,
  completed_at timestamptz,
  unique(user_id,module_id)
);

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  body text not null,
  anonymous_display boolean not null default false,
  status text not null default 'pending' check (status in ('pending','published','hidden','removed')),
  created_at timestamptz not null default now()
);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  status text not null default 'published',
  created_at timestamptz not null default now()
);

create table if not exists public.moderation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id),
  target_type text not null,
  target_id uuid not null,
  reason text not null,
  status text not null default 'open',
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organization_type text not null check (organization_type in ('university','employer','sponsor','other')),
  created_at timestamptz not null default now()
);

create table if not exists public.organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member',
  unique(organization_id,user_id)
);

create table if not exists public.sponsored_credits (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id),
  beneficiary_user_id uuid references public.profiles(id),
  service_id uuid references public.services(id),
  amount_cents integer not null default 0,
  status text not null default 'available',
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  event_type text not null,
  object_type text,
  object_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  consent_type text not null,
  consent_version text not null,
  accepted_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

-- Enable RLS. Policies below are deliberately conservative starter policies.
alter table public.profiles enable row level security;
alter table public.expert_profiles enable row level security;
alter table public.expert_verifications enable row level security;
alter table public.intakes enable row level security;
alter table public.availability_slots enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.refunds enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.moderation_reports enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.notifications enable row level security;
alter table public.consent_records enable row level security;

create policy "users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "users read own intakes" on public.intakes for select using (auth.uid() = user_id);
create policy "users create own intakes" on public.intakes for insert with check (auth.uid() = user_id);
create policy "users read own bookings" on public.bookings for select using (auth.uid() = user_id);
create policy "users read own payments" on public.payments for select using (auth.uid() = user_id);
create policy "users read own progress" on public.lesson_progress for select using (auth.uid() = user_id);
create policy "users update own progress" on public.lesson_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users read own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "users update own notifications" on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users read own consents" on public.consent_records for select using (auth.uid() = user_id);
create policy "users create own consents" on public.consent_records for insert with check (auth.uid() = user_id);
create policy "published posts visible" on public.community_posts for select using (status = 'published');
create policy "users create community posts" on public.community_posts for insert with check (auth.uid() = user_id);
create policy "published comments visible" on public.community_comments for select using (status = 'published');
create policy "users create comments" on public.community_comments for insert with check (auth.uid() = user_id);

-- IMPORTANT:
-- This starter intentionally does NOT create broad admin or expert policies.
-- Add narrowly scoped policies after defining a secure role/claims model.
-- Do not rely on a client-editable profiles.role column for authorization.
-- Use trusted server-side claims / security-definer functions with careful review.
-- Add RLS policies and tests for expert profiles, slots, bookings, organizations,
-- reports, verification documents, refunds and audit events before production.
