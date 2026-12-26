create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.nutrition_goals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  calories integer not null default 2000 check (calories between 500 and 10000),
  protein_g integer not null default 100 check (protein_g between 0 and 1000),
  carbs_g integer not null default 250 check (carbs_g between 0 and 1500),
  fat_g integer not null default 70 check (fat_g between 0 and 1000),
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  timezone text not null default 'UTC' check (char_length(timezone) <= 80),
  units text not null default 'metric' check (units in ('metric', 'imperial')),
  updated_at timestamptz not null default now()
);

create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  eaten_at timestamptz not null default now(),
  notes text not null default '' check (char_length(notes) <= 1000),
  image_path text,
  constraint meal_image_path_owner check (image_path is null or image_path like user_id::text || '/%'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.food_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  portion text not null default '' check (char_length(portion) <= 120),
  grams numeric(8, 2) not null check (grams between 0.1 and 5000),
  calories numeric(8, 2) not null check (calories between 0 and 10000),
  calorie_min numeric(8, 2) not null check (calorie_min between 0 and 10000),
  calorie_max numeric(8, 2) not null check (calorie_max between 0 and 10000),
  uncertainty text not null check (uncertainty in ('low', 'medium', 'high')),
  protein_g numeric(8, 2) not null check (protein_g between 0 and 1000),
  carbs_g numeric(8, 2) not null check (carbs_g between 0 and 1000),
  fat_g numeric(8, 2) not null check (fat_g between 0 and 1000),
  fiber_g numeric(8, 2) not null check (fiber_g between 0 and 1000),
  sugar_g numeric(8, 2) not null check (sugar_g between 0 and 1000),
  created_at timestamptz not null default now(),
  constraint food_item_calorie_range check (calorie_min <= calories and calories <= calorie_max)
);

create table public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  request_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, request_id)
);

create index meals_user_eaten_at_idx on public.meals (user_id, eaten_at desc);
create index meals_user_type_eaten_at_idx on public.meals (user_id, meal_type, eaten_at desc);
create index food_items_meal_id_idx on public.food_items (meal_id);
create index ai_usage_user_created_at_idx on public.ai_usage (user_id, created_at desc);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger nutrition_goals_updated_at before update on public.nutrition_goals
for each row execute function public.set_updated_at();
create trigger user_preferences_updated_at before update on public.user_preferences
for each row execute function public.set_updated_at();
create trigger meals_updated_at before update on public.meals
for each row execute function public.set_updated_at();

create function public.create_user_defaults()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80));
  insert into public.nutrition_goals (user_id) values (new.id);
  insert into public.user_preferences (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.create_user_defaults();

alter table public.profiles enable row level security;
alter table public.nutrition_goals enable row level security;
alter table public.user_preferences enable row level security;
alter table public.meals enable row level security;
alter table public.food_items enable row level security;
alter table public.ai_usage enable row level security;

grant select, update on public.profiles to authenticated;
grant select, insert, update on public.nutrition_goals, public.user_preferences to authenticated;
grant select, insert, update, delete on public.meals, public.food_items to authenticated;

create policy "Profiles are private to their owner" on public.profiles
for select to authenticated using ((select auth.uid()) = id);
create policy "Users edit their own profile" on public.profiles
for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Goals are private to their owner" on public.nutrition_goals
for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users create their own goals" on public.nutrition_goals
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own goals" on public.nutrition_goals
for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Preferences are private to their owner" on public.user_preferences
for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users create their own preferences" on public.user_preferences
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own preferences" on public.user_preferences
for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Meals are private to their owner" on public.meals
for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users create their own meals" on public.meals
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their own meals" on public.meals
for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete their own meals" on public.meals
for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Food items are private to their meal owner" on public.food_items
for select to authenticated using (
  exists (select 1 from public.meals where meals.id = food_items.meal_id and meals.user_id = (select auth.uid()))
);
create policy "Users create food items for their own meals" on public.food_items
for insert to authenticated with check (
  exists (select 1 from public.meals where meals.id = food_items.meal_id and meals.user_id = (select auth.uid()))
);
create policy "Users update food items for their own meals" on public.food_items
for update to authenticated using (
  exists (select 1 from public.meals where meals.id = food_items.meal_id and meals.user_id = (select auth.uid()))
) with check (
  exists (select 1 from public.meals where meals.id = food_items.meal_id and meals.user_id = (select auth.uid()))
);
create policy "Users delete food items for their own meals" on public.food_items
for delete to authenticated using (
  exists (select 1 from public.meals where meals.id = food_items.meal_id and meals.user_id = (select auth.uid()))
);

revoke all on public.ai_usage from anon, authenticated;

create function public.consume_ai_usage(p_request_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  inserted_id uuid;
begin
  if current_user_id is null then return false; end if;

  perform pg_advisory_xact_lock(hashtextextended(current_user_id::text, 0));
  if exists (
    select 1 from public.ai_usage
    where user_id = current_user_id
      and created_at >= (date_trunc('day', now() at time zone 'UTC') at time zone 'UTC')
    group by user_id having count(*) >= 15
  ) then
    return false;
  end if;

  insert into public.ai_usage (user_id, request_id)
  values (current_user_id, p_request_id)
  on conflict (user_id, request_id) do nothing
  returning id into inserted_id;
  return inserted_id is not null;
end;
$$;
revoke all on function public.consume_ai_usage(uuid) from public, anon;
grant execute on function public.consume_ai_usage(uuid) to authenticated;

create function public.save_meal(p_meal jsonb, p_items jsonb, p_meal_id uuid default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  result_id uuid;
begin
  if current_user_id is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Invalid meal data';
  end if;
  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 30 then
    raise exception 'Invalid meal data';
  end if;

  if p_meal_id is null then
    insert into public.meals (user_id, title, meal_type, eaten_at, notes, image_path)
    values (
      current_user_id,
      p_meal ->> 'title',
      p_meal ->> 'meal_type',
      (p_meal ->> 'eaten_at')::timestamptz,
      coalesce(p_meal ->> 'notes', ''),
      nullif(p_meal ->> 'image_path', '')
    )
    returning id into result_id;
  else
    update public.meals
    set title = p_meal ->> 'title',
        meal_type = p_meal ->> 'meal_type',
        eaten_at = (p_meal ->> 'eaten_at')::timestamptz,
        notes = coalesce(p_meal ->> 'notes', ''),
        image_path = nullif(p_meal ->> 'image_path', '')
    where id = p_meal_id and user_id = current_user_id
    returning id into result_id;
    if result_id is null then
      raise exception 'Meal not found';
    end if;
    delete from public.food_items where meal_id = result_id;
  end if;

  insert into public.food_items (
    meal_id, name, portion, grams, calories, calorie_min, calorie_max, uncertainty,
    protein_g, carbs_g, fat_g, fiber_g, sugar_g
  )
  select result_id, item.name, item.portion, item.grams, item.calories, item.calorie_min,
    item.calorie_max, item.uncertainty, item.protein_g, item.carbs_g, item.fat_g,
    item.fiber_g, item.sugar_g
  from jsonb_to_recordset(p_items) as item(
    name text, portion text, grams numeric, calories numeric, calorie_min numeric,
    calorie_max numeric, uncertainty text, protein_g numeric, carbs_g numeric,
    fat_g numeric, fiber_g numeric, sugar_g numeric
  );
  return result_id;
end;
$$;
revoke all on function public.save_meal(jsonb, jsonb, uuid) from public, anon;
grant execute on function public.save_meal(jsonb, jsonb, uuid) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('meal-images', 'meal-images', false, 6291456, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 6291456, allowed_mime_types = excluded.allowed_mime_types;

create policy "Users can manage only their own private meal images" on storage.objects
for all to authenticated
using (bucket_id = 'meal-images' and (storage.foldername(name))[1] = (select auth.uid())::text)
with check (bucket_id = 'meal-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
