-- Protege el recibo de Italia y Rusia. Aplicar antes de activar la ampliación.
-- No concede premios ni activa el evento. Se puede aplicar de nuevo.
begin;
do $migration$
begin
 if to_regprocedure('public.hemicycle_put_cloud_save_before_gbde_event(jsonb,bigint,uuid)') is null
    or to_regprocedure('public.hemicycle_put_cloud_save(jsonb,bigint,uuid)') is null then
  raise exception 'Falta la protección de recibos de la ampliación anterior.';
 end if;
 if to_regprocedure('public.hemicycle_put_cloud_save_before_itru_event(jsonb,bigint,uuid)') is null then
  alter function public.hemicycle_put_cloud_save(jsonb,bigint,uuid) rename to hemicycle_put_cloud_save_before_itru_event;
 end if;
end $migration$;
revoke all on function public.hemicycle_put_cloud_save_before_itru_event(jsonb,bigint,uuid) from public,anon,authenticated,service_role;

create or replace function public.hemicycle_put_cloud_save(p_payload jsonb,p_expected_revision bigint,p_operation_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare saved public.hemicycle_cloud_saves; proposed jsonb;
begin
 if auth.uid() is null then raise exception 'Inicia sesión.' using errcode='28000';end if;
 select * into saved from public.hemicycle_cloud_saves where user_id=auth.uid() for update;
 if saved.payload is null then raise exception 'Inicializa el progreso desde el servicio de cuenta.';end if;
 if saved.last_operation_id=p_operation_id then return jsonb_build_object('status','saved','save',public.hemicycle_get_cloud_save());end if;
 if saved.revision<>p_expected_revision then return jsonb_build_object('status','conflict','save',public.hemicycle_get_cloud_save());end if;
 proposed:=p_payload->'profile';
 if proposed ? 'itruExpansionEvent' and proposed->'itruExpansionEvent' is distinct from saved.payload->'profile'->'itruExpansionEvent' then
  raise exception 'Las entregas del evento se validan en el servidor.' using errcode='22023';
 end if;
 if saved.payload->'profile' ? 'itruExpansionEvent' then
  proposed:=proposed||jsonb_build_object('itruExpansionEvent',saved.payload->'profile'->'itruExpansionEvent');
 end if;
 return public.hemicycle_put_cloud_save_before_itru_event(jsonb_set(p_payload,'{profile}',proposed),p_expected_revision,p_operation_id);
end $$;
revoke all on function public.hemicycle_put_cloud_save(jsonb,bigint,uuid) from public,anon,service_role;
grant execute on function public.hemicycle_put_cloud_save(jsonb,bigint,uuid) to authenticated;
-- Habilita offline13 y conserva todas las versiones ya descargadas.
do $migration$
declare
 definition text;
 previous_rule text := quote_literal('offline12');
 new_rule text := quote_literal('offline13');
begin
 if to_regprocedure('public.hemicycle_offline_download(uuid,text)') is null then
  raise exception 'Falta la función de preparación de partidas descargadas.';
 end if;
 definition := pg_get_functiondef('public.hemicycle_offline_download(uuid,text)'::regprocedure);
 if length(definition)-length(replace(definition,previous_rule,''))<>length(previous_rule) then
  raise exception 'Verifica la migración de offline12 antes de habilitar offline13.';
 end if;
 if position(new_rule in definition)=0 then
  execute replace(definition,previous_rule,previous_rule||','||new_rule);
 end if;
end $migration$;
revoke all on function public.hemicycle_offline_download(uuid,text) from public,anon,authenticated;
grant execute on function public.hemicycle_offline_download(uuid,text) to service_role;
notify pgrst,'reload schema';
commit;
