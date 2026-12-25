// Run: node hooks/agy-auto.test.js
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const {
  unwrapUserRequest,
  cleanAssistantText,
  inspectTranscript,
  shouldSkipInvocation,
  terminateNotice,
  injectAgy,
  fallbackNotice,
  buildBoundedInput,
  agyArgs,
  resolveAgyBin,
} = require('./agy-auto');

// 1. User request unwrapping & kettu-next stripping
assert.strictEqual(
  unwrapUserRequest('<USER_REQUEST>\n改下登录页按钮\n</USER_REQUEST>\n<ADDITIONAL_METADATA>\ntime\n</ADDITIONAL_METADATA>'),
  '改下登录页按钮',
  'extracts text inside <USER_REQUEST>',
);
assert.strictEqual(unwrapUserRequest('  普通输入  '), '普通输入', 'falls back to trimmed raw input');
assert.strictEqual(
  cleanAssistantText('已经改好了。\n\n<!--kettu-next: 继续测试-->'),
  '已经改好了。',
  'strips trailing kettu-next hint',
);

// 2. Antigravity transcript inspection (context + wakeup/subagent detection)
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hualai-agy-test-'));
try {
  const tp = path.join(tmpDir, 'transcript.jsonl');
  const writeLines = (rows) => fs.writeFileSync(tp, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');

  writeLines([
    { step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\n把 A、B 改上去\n</USER_REQUEST>' },
    { step_index: 1, source: 'SYSTEM_SDK', type: 'SYSTEM_MESSAGE', content: 'snapshot' },
    { step_index: 2, source: 'MODEL', type: 'PLANNER_RESPONSE', tool_calls: [{ name: 'read_file' }] },
    { step_index: 3, source: 'MODEL', type: 'GENERIC', content: 'tool result' },
    { step_index: 4, source: 'MODEL', type: 'PLANNER_RESPONSE', content: 'A 已处理，B 待定。\n<!--kettu-next: 继续处理 B-->' },
    { step_index: 5, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\n改下登录页的登录按钮，颜色太淡了\n</USER_REQUEST>' },
  ]);

  const info = inspectTranscript(tp, '改下登录页的登录按钮，颜色太淡了');
  assert.strictEqual(info.context, 'User: 把 A、B 改上去\n\nAssistant: A 已处理，B 待定。', 'extracts clean context and drops current draft');
  assert.deepStrictEqual(info.lastUser, { stepIndex: 5, source: 'USER_EXPLICIT', text: '改下登录页的登录按钮，颜色太淡了' });
  assert.strictEqual(info.hasPlannerAfterLastUser, false, 'fresh turn has no planner response after last user step');

  // Fresh turn should NOT skip
  const baseHook = {
    conversationId: 'conv-1',
    invocationNum: 0,
    initialNumSteps: 6,
    lastUserInput: '改下登录页的登录按钮，颜色太淡了',
    transcriptPath: tp,
    artifactDirectoryPath: tmpDir,
  };
  assert.strictEqual(shouldSkipInvocation(baseHook, info, {}, {}), false, 'fresh explicit user turn runs');
  assert.strictEqual(shouldSkipInvocation({ ...baseHook, invocationNum: 1 }, info, {}, {}), true, 'non-zero invocationNum skipped');
  assert.strictEqual(shouldSkipInvocation(baseHook, info, {}, { HUALAI_AUTO_CHILD: '1' }), true, 'child env skipped');
  assert.strictEqual(shouldSkipInvocation(baseHook, info, {}, { HUALAI_AUTO_SKIP: '1' }), true, 'skip env skipped');
  assert.strictEqual(shouldSkipInvocation(baseHook, info, { lastUserStepIndex: 5 }, {}), true, 'already processed stepIndex skipped');
  assert.strictEqual(
    shouldSkipInvocation(
      { ...baseHook, lastUserInput: 'You are now acting ONLY as a prompt enhancer for a coding agent\n<draft>x</draft>' },
      info,
      {},
      {},
    ),
    true,
    'self-marker prompt skipped even without child env',
  );

  // Wakeup turn (background task finished after model already responded to step 5)
  writeLines([
    { step_index: 5, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\n改下登录页的登录按钮，颜色太淡了\n</USER_REQUEST>' },
    { step_index: 6, source: 'MODEL', type: 'PLANNER_RESPONSE', content: '已启动后台任务' },
    { step_index: 7, source: 'SYSTEM', type: 'SYSTEM_MESSAGE', content: 'Task finished' },
  ]);
  const wakeupInfo = inspectTranscript(tp, '改下登录页的登录按钮，颜色太淡了');
  assert.strictEqual(wakeupInfo.hasPlannerAfterLastUser, true, 'detects wakeup turn after planner response');
  assert.strictEqual(shouldSkipInvocation(baseHook, wakeupInfo, {}, {}), true, 'wakeup turn skipped');

  // Subagent turn (source !== USER_EXPLICIT)
  writeLines([
    { step_index: 0, source: 'SUBAGENT', type: 'USER_INPUT', content: '请帮我调研一下这个仓库' },
  ]);
  const subInfo = inspectTranscript(tp, '请帮我调研一下这个仓库');
  assert.strictEqual(shouldSkipInvocation(baseHook, subInfo, {}, {}), true, 'subagent source skipped');

  // 3. PreInvocationHookResult strict schema checks (only injectSteps / terminationBehavior)
  const term = terminateNotice('hualai 自动增强：已开启');
  assert.deepStrictEqual(Object.keys(term).sort(), ['injectSteps', 'terminationBehavior']);
  assert.strictEqual(term.terminationBehavior, 'terminate');
  assert.strictEqual(term.injectSteps[0].systemMessage.systemMessage, '');
  assert.strictEqual(term.injectSteps[0].systemMessage.metadata.user_markdown, 'hualai 自动增强：已开启');

  const inj = injectAgy('把按钮调深。\n\n---\n（给你的提示，不属于提示词）当前项目没有 codegraph 索引。\n<!--kettu-next: 继续-->');
  assert.deepStrictEqual(Object.keys(inj), ['injectSteps']);
  const sysMsg = inj.injectSteps[0].systemMessage;
  assert.ok(sysMsg.systemMessage.includes('<hualai-enhanced>\n把按钮调深。\n</hualai-enhanced>'));
  assert.ok(!sysMsg.systemMessage.includes('给你的提示'), 'install tip excluded from model context');
  assert.ok(sysMsg.metadata.user_markdown.includes('给你的提示'), 'install tip shown to user');
  assert.ok(!sysMsg.metadata.user_markdown.includes('kettu-next'), 'kettu-next stripped');

  const fb = fallbackNotice('boom');
  assert.deepStrictEqual(Object.keys(fb), ['injectSteps']);
  assert.ok(fb.injectSteps[0].systemMessage.metadata.user_markdown.includes('boom'));

  // 4. Bounded arg builder & agyArgs
  const bounded = buildBoundedInput('x'.repeat(20000), 'BODY', 500);
  assert.ok(bounded.length <= 500 && bounded.endsWith('BODY'), 'trims context to fit maxChars');
  const argsDefault = agyArgs('hello', {});
  assert.ok(argsDefault.includes('--no-server') && argsDefault.includes('--mode') && argsDefault.includes('plan') && argsDefault.includes('low'));
  const argsServer = agyArgs('hello', { HUALAI_AGY_USE_SERVER: '1', HUALAI_AGY_EFFORT: 'default', HUALAI_AGY_MODEL: 'flash' });
  assert.ok(!argsServer.includes('--no-server') && !argsServer.includes('--effort') && argsServer.includes('--model'));
  assert.strictEqual(resolveAgyBin({ HUALAI_AGY_BIN: '/custom/agy' }, 'win32'), '/custom/agy');
  assert.strictEqual(resolveAgyBin({}, 'darwin'), 'agy');

  // 5. E2E hook process test with fake agy executable (no real model call)
  const fakeHome = fs.mkdtempSync(path.join(os.tmpdir(), 'hualai-agy-e2e-'));
  try {
    const fakeBin = path.join(fakeHome, process.platform === 'win32' ? 'fake-agy.js' : 'fake-agy');
    const runner = path.join(fakeHome, process.platform === 'win32' ? 'fake-agy.cmd' : 'fake-agy.sh');
    fs.writeFileSync(fakeBin, 'process.stdout.write("增强后的测试提示词\\n");\n');
    const envBase = {
      ...process.env,
      HOME: fakeHome,
      USERPROFILE: fakeHome,
      HUALAI_AUTO_CHILD: '',
      HUALAI_AUTO_SKIP: '',
      HUALAI_AGY_BACKEND: 'agy',
    };

    const runHook = (payload, extraEnv = {}) =>
      spawnSync(process.execPath, [path.join(__dirname, 'agy-auto.js')], {
        input: JSON.stringify(payload),
        env: { ...envBase, ...extraEnv },
        encoding: 'utf8',
        timeout: 10000,
      });

    const e2eTranscript = path.join(fakeHome, 'transcript.jsonl');
    const artDir = path.join(fakeHome, 'artifacts');

    // Toggle on via hook
    fs.writeFileSync(e2eTranscript, JSON.stringify({ step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\nhualai on\n</USER_REQUEST>' }) + '\n');
    const onRes = runHook({ conversationId: 'e2e', invocationNum: 0, initialNumSteps: 1, lastUserInput: 'hualai on', transcriptPath: e2eTranscript, artifactDirectoryPath: artDir });
    assert.strictEqual(onRes.status, 0);
    const onJson = JSON.parse(onRes.stdout);
    assert.strictEqual(onJson.terminationBehavior, 'terminate');
    assert.ok(fs.existsSync(path.join(fakeHome, '.claude', 'hualai-auto-on')), 'flag file created');

    // Status check
    fs.writeFileSync(e2eTranscript, JSON.stringify({ step_index: 1, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\nhualai status\n</USER_REQUEST>' }) + '\n');
    const stRes = runHook({ conversationId: 'e2e', invocationNum: 0, initialNumSteps: 2, lastUserInput: 'hualai status', transcriptPath: e2eTranscript, artifactDirectoryPath: artDir });
    assert.ok(JSON.parse(stRes.stdout).injectSteps[0].systemMessage.metadata.user_markdown.includes('已开启'));

    // Short reply skipped
    fs.writeFileSync(e2eTranscript, JSON.stringify({ step_index: 2, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\n继续\n</USER_REQUEST>' }) + '\n');
    const shortRes = runHook({ conversationId: 'e2e', invocationNum: 0, initialNumSteps: 3, lastUserInput: '继续', transcriptPath: e2eTranscript, artifactDirectoryPath: artDir });
    assert.deepStrictEqual(JSON.parse(shortRes.stdout), {}, 'short reply returns empty object');

    // Real rewrite using node as fake agy binary via wrapper script / executable
    // On Windows, shell:false cannot run .cmd directly, so test with process.execPath via a tiny shim or test codex backend e2e too.
    if (process.platform === 'win32') {
      fs.writeFileSync(path.join(fakeHome, 'codex.cmd'), '@echo enhanced-from-codex\r\n');
    } else {
      fs.writeFileSync(runner, `#!/bin/sh\n"${process.execPath}" "${fakeBin}"\n`, { mode: 0o755 });
      fs.writeFileSync(path.join(fakeHome, 'codex'), '#!/bin/sh\nprintf enhanced-from-codex\n', { mode: 0o755 });
    }
    fs.writeFileSync(e2eTranscript, JSON.stringify({ step_index: 3, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\n改下登录页的登录按钮，颜色太淡了\n</USER_REQUEST>' }) + '\n');
    const rwRes = runHook(
      { conversationId: 'e2e', invocationNum: 0, initialNumSteps: 4, lastUserInput: '改下登录页的登录按钮，颜色太淡了', transcriptPath: e2eTranscript, artifactDirectoryPath: artDir, cwd: fakeHome },
      process.platform === 'win32'
        ? { HUALAI_AGY_BACKEND: 'codex', PATH: fakeHome }
        : { HUALAI_AGY_BACKEND: 'agy', HUALAI_AGY_BIN: runner },
    );
    assert.strictEqual(rwRes.status, 0);
    const rwJson = JSON.parse(rwRes.stdout);
    const expectedText = process.platform === 'win32' ? 'enhanced-from-codex' : '增强后的测试提示词';
    assert.ok(rwJson.injectSteps[0].systemMessage.systemMessage.includes(expectedText), 'enhanced prompt injected');
    assert.ok(rwJson.injectSteps[0].systemMessage.metadata.user_markdown.includes(expectedText), 'enhanced prompt displayed');

    // Re-running same step_index is deduplicated
    const dupRes = runHook(
      { conversationId: 'e2e', invocationNum: 0, initialNumSteps: 4, lastUserInput: '改下登录页的登录按钮，颜色太淡了', transcriptPath: e2eTranscript, artifactDirectoryPath: artDir, cwd: fakeHome },
      process.platform === 'win32'
        ? { HUALAI_AGY_BACKEND: 'codex', PATH: fakeHome }
        : { HUALAI_AGY_BACKEND: 'agy', HUALAI_AGY_BIN: runner },
    );
    assert.deepStrictEqual(JSON.parse(dupRes.stdout), {}, 'same step_index is not rewritten twice');

    // Toggle off
    fs.writeFileSync(e2eTranscript, JSON.stringify({ step_index: 4, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\nhualai off\n</USER_REQUEST>' }) + '\n');
    const offRes = runHook({ conversationId: 'e2e', invocationNum: 0, initialNumSteps: 5, lastUserInput: 'hualai off', transcriptPath: e2eTranscript, artifactDirectoryPath: artDir });
    assert.strictEqual(JSON.parse(offRes.stdout).terminationBehavior, 'terminate');
    assert.ok(!fs.existsSync(path.join(fakeHome, '.claude', 'hualai-auto-on')), 'flag file removed');
  } finally {
    fs.rmSync(fakeHome, { recursive: true, force: true });
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log('ok');
