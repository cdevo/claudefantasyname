-- Security fix (advisor 0028/0029): publish_entity is SECURITY DEFINER and was
-- callable by anon/authenticated via /rest/v1/rpc. Only the service role (the
-- publish script) may execute it — matching schema-spec §2's stated intent.

revoke execute on function publish_entity(jsonb, jsonb) from public;
revoke execute on function publish_entity(jsonb, jsonb) from anon;
revoke execute on function publish_entity(jsonb, jsonb) from authenticated;
grant execute on function publish_entity(jsonb, jsonb) to service_role;
