import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
it('enforces workspace isolation, rate limits and account deletion in Postgres', async () => {
  const db = new PGlite();
  const a = '00000000-0000-0000-0000-000000000001',
    b = '00000000-0000-0000-0000-000000000002';
  try {
    await db.exec(`create role authenticated; create role anon; create schema auth;
create table auth.users(id uuid primary key);
insert into auth.users values ('${a}'),('${b}');
create function auth.uid() returns uuid language sql stable as $$ select current_setting('request.jwt.claim.sub')::uuid $$;
grant usage on schema auth to authenticated;`);
    await db.exec(readFileSync('supabase/migrations/202701010001_workspace.sql', 'utf8'));
    await db.exec(`set role anon`);
    await expect(db.query('select * from workspaces')).rejects.toThrow();
    await db.exec(
      `set role authenticated;set request.jwt.claim.sub='${a}';insert into workspaces(records) values ('[]'); set request.jwt.claim.sub='${b}';`,
    );
    expect((await db.query('select * from workspaces')).rows).toHaveLength(0);
    expect((await db.query('update workspaces set revision=3 returning owner')).rows).toHaveLength(
      0,
    );
    await expect(
      db.query(`insert into workspaces(owner,records) values ('${a}','[]')`),
    ).rejects.toThrow();
    await db.exec(`insert into workspaces(records) values ('[]')`);
    for (let i = 0; i < 21; i++)
      expect((await db.query('select reserve_request() as ok')).rows[0]).toEqual({ ok: i < 20 });
    await db.exec('select delete_my_account(); reset role;');
    expect((await db.query('select owner from workspaces')).rows).toEqual([{ owner: a }]);
  } finally {
    await db.close();
  }
}, 30000);
