-- Public newsletter signups from the homepage footer.
-- Anonymous and signed-in visitors may insert one row. They cannot read, update, or delete addresses.

create table if not exists public.newsletter_subscribers (
  id uuid primary key default uuid_generate_v4(),
  email text not null,
  created_at timestamptz not null default now(),
  constraint newsletter_subscribers_email_format check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  constraint newsletter_subscribers_email_unique unique (email)
);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Anyone can join the newsletter" on public.newsletter_subscribers;
create policy "Anyone can join the newsletter"
on public.newsletter_subscribers
for insert
to anon, authenticated
with check (
  char_length(email) between 6 and 320
  and email = lower(email)
);

revoke all on public.newsletter_subscribers from anon, authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
