-- Speeds up workspace-scoped history lookups and cascades for Spirit AI messages.
create index if not exists spirit_ai_messages_workspace_id_idx
  on public.spirit_ai_messages (workspace_id);
