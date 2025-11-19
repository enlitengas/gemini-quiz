-- Create games table
create table games (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'waiting', -- 'waiting', 'active', 'finished'
  current_question_index integer default -1,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create players table
create table players (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references games(id) on delete cascade not null,
  name text not null,
  score integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create questions table
create table questions (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references games(id) on delete cascade not null,
  type text not null, -- 'mcq', 'snake', etc.
  payload jsonb not null, -- question text, options, etc.
  order_index integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create answers table
create table answers (
  id uuid primary key default gen_random_uuid(),
  game_id uuid references games(id) on delete cascade not null,
  player_id uuid references players(id) on delete cascade not null,
  question_id uuid references questions(id) on delete cascade not null,
  answer_data jsonb not null,
  is_correct boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Realtime
alter publication supabase_realtime add table games;
alter publication supabase_realtime add table players;
alter publication supabase_realtime add table questions;
alter publication supabase_realtime add table answers;

-- Simple RLS (Open for now for simplicity of the prototype, can be locked down later)
alter table games enable row level security;
create policy "Public games access" on games for all using (true) with check (true);

alter table players enable row level security;
create policy "Public players access" on players for all using (true) with check (true);

alter table questions enable row level security;
create policy "Public questions access" on questions for all using (true) with check (true);

alter table answers enable row level security;
create policy "Public answers access" on answers for all using (true) with check (true);
