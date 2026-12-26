// Run: npm install --no-save @electric-sql/pglite && node tests/rls.mjs
// Local PostgreSQL emulation of Supabase roles, auth.uid() and storage tables.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
const admin='00000000-0000-4000-8000-000000000001', outsider='00000000-0000-4000-8000-000000000002';
await db.exec(`
CREATE ROLE anon; CREATE ROLE authenticated;
CREATE SCHEMA auth; CREATE SCHEMA storage;
CREATE TABLE auth.users(id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
GRANT USAGE ON SCHEMA auth,storage TO anon,authenticated;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon,authenticated;
CREATE TABLE storage.buckets(id text PRIMARY KEY,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);
CREATE TABLE storage.objects(id text PRIMARY KEY,bucket_id text);
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,DELETE,UPDATE ON storage.objects TO anon,authenticated;
INSERT INTO auth.users VALUES ('${admin}'),('${outsider}');
`);
await db.exec(readFileSync(new URL('../supabase/schema.sql',import.meta.url),'utf8'));
await db.exec(readFileSync(new URL('../supabase/seed.sql',import.meta.url),'utf8'));
await db.exec(`INSERT INTO portfolio_private.admins VALUES ('${admin}');
INSERT INTO projects(id,title,is_published) VALUES ('draft','Draft',false);
INSERT INTO skill_categories(id,title,is_published) VALUES ('hidden-category','Hidden',false);
INSERT INTO skills(id,category_id,name,is_published) VALUES ('hidden-skill','hidden-category','Hidden',true);`);
async function role(name,uid=''){
 await db.exec('RESET ROLE; SET ROLE '+name);
 await db.query("SELECT set_config('request.jwt.claim.sub',$1,false)",[uid]);
}
const count=async q=>Number((await db.query(q)).rows[0].count);
await role('anon');
assert.equal(await count('SELECT count(*) FROM projects'),3);
assert.equal(await count("SELECT count(*) FROM skills WHERE id='hidden-skill'"),0);
await assert.rejects(db.exec("INSERT INTO projects(title) VALUES ('Forbidden')"));
await assert.rejects(db.exec("INSERT INTO storage.objects VALUES ('bad','portfolio-media')"));
await role('authenticated',outsider);
assert.equal((await db.query('SELECT is_portfolio_admin() AS allowed')).rows[0].allowed,false);
assert.equal(await count("SELECT count(*) FROM projects WHERE id='draft'"),0);
await assert.rejects(db.exec("INSERT INTO projects(title) VALUES ('Forbidden')"));
assert.equal((await db.query("UPDATE projects SET title='Forbidden' WHERE id='project-1' RETURNING id")).rows.length,0);
await assert.rejects(db.exec("INSERT INTO portfolio_private.admins VALUES ('"+outsider+"')"));
await assert.rejects(db.exec("INSERT INTO storage.objects VALUES ('bad','portfolio-media')"));
await role('authenticated',admin);
assert.equal((await db.query('SELECT is_portfolio_admin() AS allowed')).rows[0].allowed,true);
assert.equal(await count('SELECT count(*) FROM projects'),4);
await db.exec("INSERT INTO projects(id,title,is_published) VALUES ('new','New',true); UPDATE projects SET title='Edited' WHERE id='new'; INSERT INTO storage.objects VALUES ('good','portfolio-media');");
assert.equal(await count("SELECT count(*) FROM projects WHERE title='Edited'"),1);
await assert.rejects(db.exec("INSERT INTO storage.objects VALUES ('wrong','other')"));
await role('anon');
assert.equal(await count("SELECT count(*) FROM projects WHERE title='Edited'"),1);
await role('authenticated',admin);
await db.exec("DELETE FROM projects WHERE id='new'; DELETE FROM storage.objects WHERE id='good';");
assert.equal(await count("SELECT count(*) FROM projects WHERE id='new'"),0);
await db.close();
console.log('Schema, seed, anonymous read, drafts, outsider denial, administrator CRUD, storage boundaries: PASS');
