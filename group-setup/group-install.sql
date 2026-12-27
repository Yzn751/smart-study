-- Smart Study V7 group practice. Run once in a dedicated Supabase project's SQL editor.
begin;
create schema if not exists smart_group_private;
revoke all on schema smart_group_private from public, anon, authenticated;
create table if not exists smart_group_private.rooms (
  code text primary key check (code ~ '^[0-9]{6}$'),
  owner_token uuid not null default gen_random_uuid(),
  title text not null,
  questions jsonb not null,
  duration integer not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours',
  closed boolean not null default false
);
create table if not exists smart_group_private.attempts (
  token uuid primary key default gen_random_uuid(),
  code text not null references smart_group_private.rooms(code) on delete cascade,
  alias text not null,
  alias_key text not null,
  started_at timestamptz not null default now(),
  deadline timestamptz not null,
  submitted_at timestamptz,
  score integer,
  answers jsonb,
  unique(code,alias_key)
);
alter table smart_group_private.rooms enable row level security;
alter table smart_group_private.attempts enable row level security;
revoke all on all tables in schema smart_group_private from public, anon, authenticated;

create or replace function public.ss_group_create(p_title text,p_questions jsonb,p_duration integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare c text; t uuid; q jsonb; opt jsonb; n int;
begin
 if p_title is null or char_length(btrim(p_title)) not between 1 and 100 or p_duration is null or p_duration not between 1 and 90 or p_questions is null or jsonb_typeof(p_questions) <> 'array' then raise exception 'INVALID_ROOM'; end if;
 n := jsonb_array_length(p_questions);
 if n not between 1 and 60 or octet_length(p_questions::text)>150000 then raise exception 'INVALID_QUESTIONS'; end if;
 for q in select value from jsonb_array_elements(p_questions) loop
   if jsonb_typeof(q) is distinct from 'object' or jsonb_typeof(q->'prompt') is distinct from 'string' or char_length(q->>'prompt') not between 1 and 2000 or jsonb_typeof(q->'options') is distinct from 'array' or jsonb_typeof(q->'correct') is distinct from 'number' then raise exception 'INVALID_QUESTIONS'; end if;
   if jsonb_array_length(q->'options') not between 2 and 4 or (q->>'correct') !~ '^[0-3]$' or (q->>'correct')::int >= jsonb_array_length(q->'options') then raise exception 'INVALID_QUESTIONS'; end if;
   for opt in select value from jsonb_array_elements(q->'options') loop
     if jsonb_typeof(opt) is distinct from 'string' or char_length(opt #>> '{}') not between 1 and 1200 then raise exception 'INVALID_QUESTIONS'; end if;
   end loop;
 end loop;
 -- Serialize creation to enforce capacity and avoid collisions.
 perform pg_advisory_xact_lock(81727001);
 delete from smart_group_private.rooms where expires_at <= now();
 if (select count(*) from smart_group_private.rooms) >= 200 then raise exception 'CAPACITY'; end if;
 loop
   c := lpad(floor(random()*1000000)::int::text,6,'0');
   exit when not exists(select 1 from smart_group_private.rooms r where r.code=c);
 end loop;
 insert into smart_group_private.rooms(code,title,questions,duration) values(c,btrim(p_title),p_questions,p_duration) returning owner_token into t;
 return jsonb_build_object('code',c,'owner',t);
end $$;

create or replace function public.ss_group_join(p_code text,p_alias text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r smart_group_private.rooms%rowtype; a smart_group_private.attempts%rowtype; safe_questions jsonb;
begin
 if p_alias is null or char_length(btrim(p_alias)) not between 1 and 40 or p_alias ~ '[[:cntrl:]]' then raise exception 'INVALID_ALIAS'; end if;
 select * into r from smart_group_private.rooms where code=p_code and expires_at>now() for update;
 if not found or r.closed then raise exception 'NOT_OPEN'; end if;
 if exists(select 1 from smart_group_private.attempts where code=p_code and alias_key=lower(btrim(p_alias))) then raise exception 'ALIAS_USED'; end if;
 if (select count(*) from smart_group_private.attempts where code=p_code)>=100 then raise exception 'ROOM_FULL'; end if;
 insert into smart_group_private.attempts(code,alias,alias_key,deadline) values(p_code,btrim(p_alias),lower(btrim(p_alias)),least(now()+make_interval(mins=>r.duration),r.expires_at)) returning * into a;
 select jsonb_agg(jsonb_build_object('prompt',v->'prompt','options',v->'options') order by ord) into safe_questions from jsonb_array_elements(r.questions) with ordinality as x(v,ord);
 return jsonb_build_object('token',a.token,'title',r.title,'deadline',a.deadline,'server_now',now(),'questions',safe_questions);
end $$;

create or replace function public.ss_group_resume(p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r smart_group_private.rooms%rowtype; a smart_group_private.attempts%rowtype; safe_questions jsonb;
begin
 select * into a from smart_group_private.attempts where token=p_token;
 if not found then raise exception 'NOT_FOUND'; end if;
 select * into r from smart_group_private.rooms where code=a.code and expires_at>now();
 if not found then raise exception 'NOT_FOUND'; end if;
 if a.submitted_at is not null then return jsonb_build_object('score',a.score,'total',jsonb_array_length(r.questions),'title',r.title); end if;
 select jsonb_agg(jsonb_build_object('prompt',v->'prompt','options',v->'options') order by ord) into safe_questions from jsonb_array_elements(r.questions) with ordinality as x(v,ord);
 return jsonb_build_object('token',a.token,'title',r.title,'deadline',a.deadline,'server_now',now(),'questions',safe_questions,'closed',r.closed);
end $$;

create or replace function public.ss_group_submit(p_token uuid,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r smart_group_private.rooms%rowtype; a smart_group_private.attempts%rowtype; n int; result int:=0; i int; ans jsonb;
begin
 select * into a from smart_group_private.attempts where token=p_token;
 if not found then raise exception 'NOT_FOUND'; end if;
 select * into r from smart_group_private.rooms where code=a.code and expires_at>now() for share;
 if not found then raise exception 'NOT_FOUND'; end if;
 select * into a from smart_group_private.attempts where token=p_token for update;
 if not found then raise exception 'NOT_FOUND'; end if;
 n:=jsonb_array_length(r.questions);
 if a.submitted_at is not null then return jsonb_build_object('score',a.score,'total',n,'title',r.title); end if;
 if r.closed or now()>a.deadline+interval '20 seconds' then raise exception 'TIME_OVER'; end if;
 if p_answers is null or jsonb_typeof(p_answers) <> 'array' then raise exception 'INVALID_ANSWERS'; end if;
 if jsonb_array_length(p_answers)<>n then raise exception 'INVALID_ANSWERS'; end if;
 for i in 0..n-1 loop
  ans:=p_answers->i;
  if ans='null'::jsonb then continue; end if;
  if jsonb_typeof(ans)<>'number' or ans::text !~ '^[0-3]$' then raise exception 'INVALID_ANSWERS'; end if;
  if (ans::text)::int >= jsonb_array_length(r.questions->i->'options') then raise exception 'INVALID_ANSWERS'; end if;
  if ans=r.questions->i->'correct' then result:=result+1; end if;
 end loop;
 update smart_group_private.attempts set score=result,answers=p_answers,submitted_at=now() where token=p_token;
 return jsonb_build_object('score',result,'total',n,'title',r.title);
end $$;

create or replace function public.ss_group_results(p_code text,p_owner uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r smart_group_private.rooms%rowtype; data jsonb; misses jsonb;
begin
 select * into r from smart_group_private.rooms where code=p_code and owner_token=p_owner and expires_at>now();
 if not found then raise exception 'NOT_FOUND'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('alias',alias,'score',score,'state',case when submitted_at is not null then 'done' when r.closed or deadline<now() then 'ended' else 'active' end) order by started_at),'[]'::jsonb)
 into data from smart_group_private.attempts where code=p_code;
 select coalesce(jsonb_agg(jsonb_build_object('number',ord,'prompt',q->>'prompt','wrong',(select count(*) from smart_group_private.attempts a where a.code=p_code and a.submitted_at is not null and a.answers->((ord-1)::int) is distinct from q->'correct')) order by ord),'[]'::jsonb)
 into misses from jsonb_array_elements(r.questions) with ordinality as x(q,ord);
 return jsonb_build_object('title',r.title,'code',r.code,'closed',r.closed,'total',jsonb_array_length(r.questions),'expires_at',r.expires_at,'students',data,'misses',misses);
end $$;

create or replace function public.ss_group_close(p_code text,p_owner uuid,p_delete boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
 if p_delete then delete from smart_group_private.rooms where code=p_code and owner_token=p_owner;
 else update smart_group_private.rooms set closed=true where code=p_code and owner_token=p_owner and expires_at>now(); end if;
 if not found then raise exception 'NOT_FOUND'; end if;
 return jsonb_build_object('ok',true);
end $$;

-- Only these narrowly scoped functions are callable by unregistered visitors.
revoke all on function public.ss_group_create(text,jsonb,integer),public.ss_group_join(text,text),public.ss_group_resume(uuid),public.ss_group_submit(uuid,jsonb),public.ss_group_results(text,uuid),public.ss_group_close(text,uuid,boolean) from public,anon,authenticated;
grant execute on function public.ss_group_create(text,jsonb,integer),public.ss_group_join(text,text),public.ss_group_resume(uuid),public.ss_group_submit(uuid,jsonb),public.ss_group_results(text,uuid),public.ss_group_close(text,uuid,boolean) to anon,authenticated;
-- Scheduled expiry cleanup (pg_cron is available in Supabase; optional if not enabled).
-- Existing data is inaccessible after expiry regardless of cleanup schedule.
commit;
