-- Run after group-install.sql. Temporary smoke test; no records remain after rollback.
begin;
set local role anon;
do $$
declare r jsonb; a jsonb; b jsonb; s jsonb; p jsonb; denied boolean:=false;
begin
 r:=public.ss_group_create('اختبار التفعيل',
 '[{"prompt":"2 + 2 = ?","options":["4","5"],"correct":0},{"prompt":"الشمس نجم","options":["صح","خطأ"],"correct":0}]'::jsonb,5);
 a:=public.ss_group_join(r->>'code','طالب تجريبي 1');
 b:=public.ss_group_join(r->>'code','طالب تجريبي 2');
 if a->'questions'->0 ? 'correct' then raise exception 'Answer leaked'; end if;
 s:=public.ss_group_submit((a->>'token')::uuid,'[0,1]'::jsonb);
 if (s->>'score')::int<>1 or (s->>'total')::int<>2 then raise exception 'Wrong score'; end if;
 s:=public.ss_group_resume((a->>'token')::uuid);
 if (s->>'score')::int<>1 then raise exception 'Resume wrong'; end if;
 p:=public.ss_group_results(r->>'code',(r->>'owner')::uuid);
 if jsonb_array_length(p->'students')<>2 then raise exception 'Missing students'; end if;
 begin
   perform public.ss_group_results(r->>'code',gen_random_uuid());
 exception when others then
   if sqlerrm='NOT_FOUND' then denied:=true; else raise; end if;
 end;
 if not denied then raise exception 'Unauthorized results'; end if;
 denied:=false;
 begin
   execute 'select count(*) from smart_group_private.rooms';
 exception when insufficient_privilege then denied:=true;
 end;
 if not denied then raise exception 'Private table accessible'; end if;
 perform public.ss_group_close(r->>'code',(r->>'owner')::uuid,false);
 denied:=false;
 begin
   perform public.ss_group_join(r->>'code','طالب ثالث');
 exception when others then
   if sqlerrm='NOT_OPEN' then denied:=true; else raise; end if;
 end;
 if not denied then raise exception 'Closed room accepted join'; end if;
 perform public.ss_group_close(r->>'code',(r->>'owner')::uuid,true);
 raise notice 'Smart Study group smoke test passed';
end $$;
rollback;
