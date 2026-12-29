-- Add Groq as an optional provider while retaining each user's Gemini key.
-- Keys remain encrypted by the spirit-ai Edge Function; browser roles still have no access.
alter table public.spirit_ai_settings alter column gemini_key_ciphertext drop not null;
alter table public.spirit_ai_settings alter column gemini_key_iv drop not null;
alter table public.spirit_ai_settings add column if not exists groq_key_ciphertext text;
alter table public.spirit_ai_settings add column if not exists groq_key_iv text;
alter table public.spirit_ai_settings add column if not exists ai_provider text not null default 'gemini';
alter table public.spirit_ai_settings add constraint spirit_ai_provider_valid check (ai_provider in ('gemini','groq'));
alter table public.spirit_ai_settings add constraint spirit_ai_groq_ciphertext_length check (groq_key_ciphertext is null or char_length(groq_key_ciphertext) between 1 and 4096);
alter table public.spirit_ai_settings add constraint spirit_ai_groq_iv_length check (groq_key_iv is null or char_length(groq_key_iv) between 1 and 128);
