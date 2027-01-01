-- RLS Lockdown obrigatório (Regra 01): Supabase é usado exclusivamente como banco PostgreSQL.
-- Toda tabela deve permanecer com Row-Level Security ativado e sem acesso para anon/authenticated.

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.users FROM anon, authenticated;

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.accounts FROM anon, authenticated;

ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.devices FROM anon, authenticated;

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.projects FROM anon, authenticated;

ALTER TABLE public.project_locations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.project_locations FROM anon, authenticated;

ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.chats FROM anon, authenticated;

ALTER TABLE public.agent_configs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.agent_configs FROM anon, authenticated;

ALTER TABLE public.model_prices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.model_prices FROM anon, authenticated;

ALTER TABLE public.executions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.executions FROM anon, authenticated;

ALTER TABLE public.execution_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.execution_events FROM anon, authenticated;

ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.approvals FROM anon, authenticated;

ALTER TABLE public.path_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.path_grants FROM anon, authenticated;

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.settings FROM anon, authenticated;
