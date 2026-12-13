// Optional compatibility check against a caller-supplied DSH installation.
import assert from 'node:assert/strict';
import { checkSession } from './dsh-session.mjs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

if (process.argv.length !== 3) {
  throw new Error('Usage: node tests/dsh-load.mjs <directory containing the DSH node_modules>');
}
const repo = dirname(dirname(fileURLToPath(import.meta.url)));
const runtime = createRequire(join(resolve(process.argv[2]), 'package.json'));
const dsh = runtime('@deepseek-ai/dsh/package.json');
const include = name => import(pathToFileURL(runtime.resolve(name)).href);
const { FileSystemSkillProvider } = await include('@deepseek-ai/dsh-skill-filesystem');
const { loadBaselineInstructions } = await include('@deepseek-ai/dsh-agent-instructions');
const temp = await mkdtemp(join(tmpdir(), 'dsh-workflow-load-'));
const home = join(temp, 'home');
const dshHome = join(home, '.dsh');
const agentsHome = join(home, '.agents');
const project = join(temp, 'project');
const env = { PATH: process.env.PATH, HOME: home, DSH_HOME: dshHome, DSH_AGENTS_HOME: agentsHome };
let provider;

try {
  await mkdir(home);
  await mkdir(join(project, '.git'), { recursive: true });
  execFileSync('bash', [join(repo, 'scripts/install.sh')], { env });
  execFileSync('bash', [join(repo, 'scripts/init-project.sh'), '--large', project], { env });

  // Use the public provider's host filesystem fallback with watchers disabled.
  // Explicit roots keep lookup isolated from the caller's user and bundled skills.
  const signal = new AbortController().signal;
  // The local fixture has no optional execution host service.
  const context = {
    get: () => undefined,
    logger: console,
    inject(keys) { assert.deepEqual(keys, ['execHosts']); }
  };
  provider = new FileSystemSkillProvider(context, { signal, invalidate() {} }, {
    dshHome, agentsHome, bundledSkillDir: join(temp, 'empty-bundle'), watch: false
  });
  const options = { signal, cwd: project };
  const observed = await provider.list(options);
  if (!Array.isArray(observed)) assert.equal(observed.complete, true);
  const candidates = Array.isArray(observed) ? observed : observed.candidates;
  const expected = ['build', 'production', 'quick-fix', 'review', 'spec', 'test-design', 'verify'];
  assert.deepEqual(candidates.map(item => item.name).sort(), expected);
  const skills = new Map();
  for (const item of candidates) {
    const loaded = await provider.get(item, options);
    assert.equal(loaded.source, 'user-dsh');
    assert.equal(item.rank, 400);
    assert.equal(loaded.invocation.userInvocable, true);
    assert.equal(loaded.invocation.modelInvocable, true);
    const source = await readFile(join(repo, 'skills', item.name, 'SKILL.md'), 'utf8');
    const body = source.slice(source.indexOf('\n---\n', 4) + 5).trim();
    assert.equal(loaded.content.trim(), body);
    skills.set(item.name, { body, description: loaded.description, whenToUse: loaded.whenToUse });
  }

  const baseline = await loadBaselineInstructions({ ...options, dshHome, agentsHome, maxBytes: 65536 });
  const globalText = (await readFile(join(dshHome, 'AGENTS.md'), 'utf8')).trim();
  const projectText = (await readFile(join(project, 'AGENTS.md'), 'utf8')).trim();
  const first = baseline.text.indexOf(globalText);
  assert.ok(first >= 0 && baseline.text.indexOf(projectText) > first);
  assert.deepEqual(baseline.omitted, []);
  assert.deepEqual(baseline.truncated, []);
  // A plan is ordinary project content. Package rules follow the working directory.
  const planMarker = '## Resume here';
  assert.ok((await readFile(join(project, 'docs', 'PLAN.md'), 'utf8')).includes(planMarker));
  assert.ok(!baseline.text.includes(planMarker));
  const nested = join(project, 'packages', 'editor');
  const sibling = join(project, 'packages', 'other');
  await mkdir(nested, { recursive: true });
  await mkdir(sibling);
  await writeFile(join(nested, 'AGENTS.md'), 'EDITOR_PACKAGE_RULE');
  await writeFile(join(nested, 'AGENTS.local.md'), 'EDITOR_LOCAL_RULE');
  await writeFile(join(sibling, 'AGENTS.md'), 'OTHER_PACKAGE_RULE');
  const instructions = async cwd => (await loadBaselineInstructions({
    ...options, cwd, dshHome, agentsHome, maxBytes: 65536
  })).text;
  assert.equal(await instructions(project), baseline.text);
  const scoped = await instructions(nested);
  assert.ok(scoped.includes(projectText) && scoped.includes('EDITOR_PACKAGE_RULE'));
  assert.ok(scoped.includes('EDITOR_LOCAL_RULE'));
  assert.ok(!scoped.includes('OTHER_PACKAGE_RULE') && !scoped.includes(planMarker));
  await mkdir(join(nested, '.git'));
  const inner = await instructions(nested);
  assert.ok(inner.includes(globalText) && inner.includes('EDITOR_PACKAGE_RULE'));
  assert.ok(!inner.includes(projectText), 'a nested repository starts its own instruction chain');

  const cli = join(dirname(runtime.resolve('@deepseek-ai/dsh/package.json')), dsh.bin.dsh);
  const run = (taskText, invoked = [], shadowed) =>
    checkSession({ cli, cwd: project, env, skills, taskText, invoked, globalText, projectText, shadowed });
  const task = 'Inspect the synthetic fixture.';
  const bytes = await run(task);
  for (const name of expected) await run('/' + name + ' ' + task, [name]);
  await run('/build /verify /review /verify ' + task, ['build', 'verify', 'review']);
  await run('Explain `/review` without editing.');
  await run('این تغییر را /review کن', ['review']);
  await run('این تغییر را /review، بررسی کن');

  // A project may override an installed skill. Check the winning text, not just its name.
  const local = join(project, '.dsh', 'skills', 'review');
  await mkdir(local, { recursive: true });
  const description = 'Synthetic project review';
  const body = 'Local fixture instructions only.';
  await writeFile(join(local, 'SKILL.md'), `---\nname: review\ndescription: ${description}\n---\n${body}\n`);
  const installed = skills.get('review');
  skills.set('review', { description, body });
  await run('/review ' + task, ['review'], installed);
  console.log('DSH %s passed baseline, nested scopes, catalog, seven direct loads, gesture boundaries and project override. Plain task message: %d bytes.', dsh.version, bytes);
} finally {
  try { await provider?.dispose(); } finally { await rm(temp, { recursive: true, force: true }); }
}
