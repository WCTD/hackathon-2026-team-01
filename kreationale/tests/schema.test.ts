import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const MIGRATIONS = fileURLToPath(new URL("../../supabase/migrations/", import.meta.url));
const APP = fileURLToPath(new URL("../public/playground/app.js", import.meta.url));

// The parts of the hosted platform the migrations rely on: its two client roles, the users table, and the session's user id.
const HOST = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  create publication supabase_realtime;
`;

const ADA = "11111111-1111-4111-8111-111111111111";
const BEN = "22222222-2222-4222-8222-222222222222";
const CAT = "33333333-3333-4333-8333-333333333333";

let db: PGlite;

async function as<T>(user: string | null, run: () => Promise<T>): Promise<T> {
  await db.exec(`set role ${user ? "authenticated" : "anon"}; select set_config('request.jwt.claim.sub', '${user ?? ""}', false);`);
  try {
    return await run();
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`);
  }
}

const put = (collection: string, id: string, data: object) =>
  db.query(
    `insert into public.docs (collection, id, data) values ($1, $2, $3::jsonb)
     on conflict (collection, id) do update set data = excluded.data`,
    [collection, id, data],
  );

const drop = async (collection: string, id: string) =>
  (await db.query(`delete from public.docs where collection = $1 and id = $2 returning id`, [collection, id])).rows.length;

const ids = async (collection: string) =>
  (await db.query<{ id: string }>(`select id from public.docs where collection = $1 order by id`, [collection])).rows.map((row) => row.id);

const save = (user: string, state: object) =>
  db.query(
    `insert into public.progress (user_id, state) values ($1, $2::jsonb)
     on conflict (user_id) do update set state = excluded.state`,
    [user, state],
  );

beforeAll(async () => {
  db = new PGlite();
  await db.exec(HOST);
  for (const file of readdirSync(MIGRATIONS).sort()) await db.exec(readFileSync(MIGRATIONS + file, "utf8"));
  await db.exec(`insert into auth.users (id) values ('${ADA}'), ('${BEN}'), ('${CAT}');`);
}, 60_000);

afterAll(() => db.close());

describe("playground database rules", () => {
  it("accepts exactly the collections the playground uses", async () => {
    const used = [...new Set([...readFileSync(APP, "utf8").matchAll(/collection\('([a-z]+)'\)/g)].map((match) => match[1]))].sort();
    const { rows } = await db.query<{ def: string }>(
      `select pg_get_constraintdef(oid) as def from pg_constraint where conname = 'docs_collection_known'`,
    );
    const allowed = [...rows[0].def.matchAll(/'([a-z]+)'/g)].map((match) => match[1]).sort();
    expect(used).toEqual(["ah", "blocks", "chat", "hits", "pay", "players", "pos"]);
    expect(allowed).toEqual(used);
  });

  it("lets a player write only their own score, position, hits and chat", async () => {
    for (const name of ["players", "pos", "hits", "chat"]) {
      await as(ADA, () => put(name, ADA, { n: "Ada" }));
      await as(ADA, () => put(name, ADA, { n: "Ada", t: 2 }));
      await expect(as(BEN, () => put(name, ADA, { n: "Ben" }))).rejects.toThrow(/row-level security/);
      await expect(as(BEN, () => put(name, "someone-else", { n: "Ben" }))).rejects.toThrow(/row-level security/);
      expect(await as(BEN, () => drop(name, ADA))).toBe(0);
      expect(await as(BEN, () => ids(name))).toEqual([ADA]);
    }
  });

  it("shares the blocks world: any player can place or replace a block, and none can delete one", async () => {
    await as(ADA, () => put("blocks", "v2_4_5_6", { b: 3, t: 1 }));
    await as(BEN, () => put("blocks", "v2_4_5_6", { b: 0, t: 2 }));
    const { rows } = await db.query<{ data: unknown; owner: string }>(
      `select data, owner from public.docs where collection = 'blocks' and id = 'v2_4_5_6'`,
    );
    expect(rows).toEqual([{ data: { b: 0, t: 2 }, owner: BEN }]);
    await expect(as(ADA, () => put("blocks", "anything", { b: 1 }))).rejects.toThrow(/row-level security/);
    expect(await as(ADA, () => drop("blocks", "v2_4_5_6"))).toBe(0);
  });

  it("runs the auction house the way the playground does", async () => {
    const listing = `${ADA.slice(0, 24)}_1700000000000`;
    await as(ADA, () => put("ah", listing, { s: ADA, sn: "Ada", id: "stone", n: 4, p: 20 }));
    await expect(as(BEN, () => put("ah", `${ADA.slice(0, 24)}_2`, { s: ADA }))).rejects.toThrow(/row-level security/);
    await expect(as(BEN, () => put("ah", `${BEN.slice(0, 24)}_3`, { s: ADA }))).rejects.toThrow(/row-level security/);
    expect(await as(BEN, () => drop("ah", listing))).toBe(1);
    await as(BEN, () => put("pay", listing, { to: ADA, amt: 20, bn: "Ben" }));
    expect(await as(CAT, () => drop("pay", listing))).toBe(0);
    expect(await as(ADA, () => drop("pay", listing))).toBe(1);
  });

  it("pays a seller only for a real sale, at the listed price, once", async () => {
    const listing = `${ADA.slice(0, 24)}_1700000000001`;
    await expect(as(CAT, () => put("pay", "forged", { to: ADA, amt: 99999 }))).rejects.toThrow(/row-level security/);
    await as(ADA, () => put("ah", listing, { s: ADA, sn: "Ada", id: "stone", n: 2, p: 30 }));
    await expect(as(BEN, () => put("pay", listing, { to: ADA, amt: 30 }))).rejects.toThrow(/row-level security/);
    expect(await as(BEN, () => drop("ah", listing))).toBe(1);
    await expect(as(CAT, () => put("pay", listing, { to: ADA, amt: 30 }))).rejects.toThrow(/row-level security/);
    await expect(as(BEN, () => put("pay", listing, { to: ADA, amt: 99999 }))).rejects.toThrow(/row-level security/);
    await expect(as(BEN, () => put("pay", listing, { to: BEN, amt: 30 }))).rejects.toThrow(/row-level security/);
    await as(BEN, () => put("pay", listing, { to: ADA, amt: 30, bn: "Ben" }));
    await expect(as(BEN, () => put("pay", listing, { to: ADA, amt: 30 }))).rejects.toThrow(/row-level security/);
    expect(await as(ADA, () => drop("pay", listing))).toBe(1);
    await expect(as(BEN, () => put("pay", listing, { to: ADA, amt: 30 }))).rejects.toThrow(/row-level security/);
  });

  it("caps open listings at five and rejects out-of-range prices and counts", async () => {
    const lid = (n: number) => `${CAT.slice(0, 24)}_${n}`;
    for (let i = 1; i <= 5; i++) await as(CAT, () => put("ah", lid(i), { s: CAT, id: "stone", n: 1, p: 5 }));
    await expect(as(CAT, () => put("ah", lid(6), { s: CAT, id: "stone", n: 1, p: 5 }))).rejects.toThrow(/row-level security/);
    for (let i = 1; i <= 5; i++) await as(CAT, () => drop("ah", lid(i)));
    await expect(as(CAT, () => put("ah", lid(7), { s: CAT, id: "stone", n: 1, p: 100000 }))).rejects.toThrow(/row-level security/);
    await expect(as(CAT, () => put("ah", lid(8), { s: CAT, id: "stone", n: 65, p: 5 }))).rejects.toThrow(/row-level security/);
    await expect(as(CAT, () => put("blocks", "v2_1_2_3", { b: "<img>" }))).rejects.toThrow(/row-level security/);
  });

  it("stops a player who floods writes, without touching other players", async () => {
    const EVE = "44444444-4444-4444-8444-444444444444";
    await db.exec(`insert into auth.users (id) values ('${EVE}');`);
    let accepted = 0;
    let refused: unknown = null;
    await as(EVE, async () => {
      for (let i = 0; i < 1300 && !refused; i++) {
        try {
          await put("pos", EVE, { x: i });
          accepted++;
        } catch (error) {
          refused = error;
        }
      }
    });
    expect(String(refused)).toMatch(/rate_limited/);
    expect(accepted).toBeGreaterThanOrEqual(600);
    expect(accepted).toBeLessThanOrEqual(1201);
    await as(ADA, () => put("pos", ADA, { x: 1 }));
  }, 60_000);

  it("stamps the owner from the session, whatever the client sends", async () => {
    await as(CAT, () =>
      db.query(`insert into public.docs (collection, id, data, owner) values ('chat', $1, '{}', $2)`, [CAT, ADA]),
    );
    const { rows } = await db.query<{ owner: string }>(`select owner from public.docs where collection = 'chat' and id = $1`, [CAT]);
    expect(rows[0].owner).toBe(CAT);
  });

  it("rejects documents that are not small objects in a known collection", async () => {
    await expect(as(ADA, () => put("chat", ADA, { m: "x".repeat(9000) }))).rejects.toThrow(/docs_data_size/);
    await expect(
      as(ADA, () => db.query(`insert into public.docs (collection, id, data) values ('chat', $1, '[]')`, [ADA])),
    ).rejects.toThrow(/docs_data_object/);
    await expect(as(ADA, () => put("secrets", ADA, {}))).rejects.toThrow(/docs_collection_known/);
  });

  it("keeps signed-out visitors out", async () => {
    await expect(as(null, () => ids("players"))).rejects.toThrow(/permission denied/);
    await expect(as(null, () => db.query(`select 1 from public.progress`))).rejects.toThrow(/permission denied/);
  });

  it("keeps saved progress private to its learner", async () => {
    const read = async () => (await db.query<{ state: unknown }>(`select state from public.progress`)).rows.map((row) => row.state);
    await as(ADA, () => save(ADA, { xp: 120 }));
    await as(ADA, () => save(ADA, { xp: 180 }));
    await expect(as(BEN, () => save(ADA, { xp: 0 }))).rejects.toThrow(/row-level security/);
    expect(await as(ADA, read)).toEqual([{ xp: 180 }]);
    expect(await as(BEN, read)).toEqual([]);
  });

  it("publishes document changes for live updates", async () => {
    const { rows } = await db.query<{ tablename: string }>(
      `select tablename from pg_publication_tables where pubname = 'supabase_realtime'`,
    );
    expect(rows.map((row) => row.tablename)).toEqual(["docs"]);
  });
});
