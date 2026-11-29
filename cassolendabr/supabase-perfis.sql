-- Fat Bird (site do CassolendaBR): perfis salvos online.
-- Rodar uma vez no SQL Editor do projeto Supabase fat-bird-online.
-- Pode rodar de novo sem perder dados (só recria as funções).
--
-- Regras:
--  * Mesmo nome = mesmo recorde, moedas e pássaros em qualquer aparelho.
--  * Quem usa um nome primeiro vira dono dele. O jogo cria um código secreto
--    (16 caracteres) para cada nome e guarda no aparelho. No banco fica só o
--    hash (sha256) do código.
--  * Em outro aparelho, a pessoa digita o código para usar o mesmo nome.
--  * Ninguém lê ou grava a tabela direto: RLS ligado e sem políticas. O acesso
--    é só pelas três funções abaixo, que conferem o código.

create table if not exists public.fb_perfis (
  chave          text primary key,               -- nome normalizado, minúsculo
  nome           text not null,                  -- nome como o jogador escreveu
  token_hash     text not null,                  -- sha256 do código secreto
  best           integer not null default 0,
  coins          integer not null default 0,
  unlocked       integer[] not null default '{0}',
  skin           integer not null default 0,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now()
);

alter table public.fb_perfis enable row level security;
revoke all on table public.fb_perfis from anon, authenticated;

create or replace function public.fb_chave(p_nome text)
returns text language sql immutable set search_path = public as $$
  select lower(left(regexp_replace(btrim(coalesce(p_nome, '')), '\s+', ' ', 'g'), 12))
$$;

create or replace function public.fb_hash(p_token text)
returns text language sql immutable set search_path = public as $$
  select encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
$$;

-- Devolve {status: 'livre' | 'ocupado' | 'seu', best, coins, unlocked, skin}
create or replace function public.fb_carregar(p_nome text, p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare
  r public.fb_perfis;
begin
  select * into r from public.fb_perfis where chave = public.fb_chave(p_nome);
  if not found then
    return json_build_object('status', 'livre');
  end if;
  if p_token is null or r.token_hash <> public.fb_hash(p_token) then
    return json_build_object('status', 'ocupado');
  end if;
  return json_build_object('status', 'seu', 'nome', r.nome, 'best', r.best,
                           'coins', r.coins, 'unlocked', r.unlocked, 'skin', r.skin);
end $$;

-- Cria o perfil (se o nome estiver livre) ou atualiza (se o código conferir).
-- Recorde e moedas nunca diminuem; pássaros liberados se somam.
create or replace function public.fb_salvar(p_nome text, p_token text, p_best integer,
                                            p_coins integer, p_unlocked integer[], p_skin integer)
returns json language plpgsql security definer set search_path = public as $$
declare
  k  text := public.fb_chave(p_nome);
  h  text;
  b  integer := least(greatest(coalesce(p_best, 0), 0), 100000);
  c  integer := least(greatest(coalesce(p_coins, 0), 0), 10000000);
  u  integer[];
  r  public.fb_perfis;
begin
  if k = '' or k = 'jogador' or length(coalesce(p_token, '')) < 16 then
    return json_build_object('status', 'invalido');
  end if;
  h := public.fb_hash(p_token);
  select coalesce(array_agg(distinct x order by x), '{0}') into u
    from unnest(coalesce(p_unlocked, '{}') || '{0}'::integer[]) x where x between 0 and 4;

  select * into r from public.fb_perfis where chave = k for update;
  if not found then
    insert into public.fb_perfis (chave, nome, token_hash, best, coins, unlocked, skin)
    values (k, left(btrim(p_nome), 12), h, b, c, u,
            case when p_skin between 0 and 4 then p_skin else 0 end)
    on conflict (chave) do nothing
    returning * into r;
    if not found then
      return json_build_object('status', 'ocupado');
    end if;
  elsif r.token_hash <> h then
    return json_build_object('status', 'ocupado');
  else
    update public.fb_perfis set
      nome          = left(btrim(p_nome), 12),
      best          = greatest(best, b),
      coins         = greatest(coins, c),
      unlocked      = (select array_agg(distinct x order by x) from unnest(unlocked || u) x),
      skin          = case when p_skin between 0 and 4 then p_skin else skin end,
      atualizado_em = now()
    where chave = k
    returning * into r;
  end if;
  return json_build_object('status', 'seu', 'nome', r.nome, 'best', r.best,
                           'coins', r.coins, 'unlocked', r.unlocked, 'skin', r.skin);
end $$;

-- Ranking geral (só nome e recorde).
create or replace function public.fb_ranking(p_n integer default 5)
returns table (nome text, best integer)
language sql stable security definer set search_path = public as $$
  select p.nome, p.best from public.fb_perfis p
  where p.best > 0
  order by p.best desc, p.nome
  limit least(greatest(coalesce(p_n, 5), 1), 20)
$$;

revoke all on function public.fb_carregar(text, text) from public;
revoke all on function public.fb_salvar(text, text, integer, integer, integer[], integer) from public;
revoke all on function public.fb_ranking(integer) from public;
grant execute on function public.fb_carregar(text, text) to anon, authenticated;
grant execute on function public.fb_salvar(text, text, integer, integer, integer[], integer) to anon, authenticated;
grant execute on function public.fb_ranking(integer) to anon, authenticated;

notify pgrst, 'reload schema';
