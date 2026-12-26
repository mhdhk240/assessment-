-- Run this SQL in your Supabase SQL Editor (https://vbunyghuffqghmbigner.supabase.co)
create table if not exists public.assessment_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  mentee_name text not null,
  holland_code text,
  completed_modules integer not null default 0,
  report_data jsonb not null,
  ai_report jsonb
);

-- Enable Row Level Security
alter table public.assessment_submissions enable row level security;

-- Allow inserts and reads via anon/service key (for mentor admin panel & mentee submissions)
create policy "Allow public insert for assessment_submissions"
  on public.assessment_submissions
  for insert
  with check (true);

create policy "Allow read for assessment_submissions"
  on public.assessment_submissions
  for select
  using (true);
