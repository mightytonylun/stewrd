/* Tests for the grading rules. Run: node --test agent-1/grading.test.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const G = require('./grading.js');

const LEVELS = ['Good', 'Fair', 'Poor', 'Critical'];
const ids = (g) => G.CHECKS.filter((c) => c.group === g).map((c) => c.id);
const ai = (over) => {
  const checks = { clear: 'yes' };
  G.CHECKS.forEach((c) => { if (c.id !== 'clear') checks[c.id] = 'no'; });
  return G.read({ checks: Object.assign(checks, over) });
};
const NO = { worse: 'no', fall: 'no', damp: 'no', moved: 'no' };
const me = (over) => Object.assign({}, NO, over);

test('nothing found is Good', () => {
  const r = G.grade(ai(), NO, 1);
  assert.equal(r.status, 'graded'); assert.equal(r.condition, 'Good'); assert.deepEqual(r.unchecked, []); assert.equal(r.keepClear, false);
});

test('the person saying something could fall is always Critical', () => {
  [ai(), ai({ clear: 'no' }), ai({ leaning: 'cant_tell' }), ai({ wear: 'yes' })].forEach((a) => assert.equal(G.grade(a, me({ fall: 'yes' }), 1).condition, 'Critical'));
});

test('each urgent check alone is Critical, each serious one Poor', () => {
  ids('urgent').forEach((id) => assert.equal(G.grade(ai({ [id]: 'yes' }), NO, 1).condition, 'Critical', id));
  ids('serious').forEach((id) => assert.equal(G.grade(ai({ [id]: 'yes' }), NO, 1).condition, 'Poor', id));
});

test('damp or movement reported by the person is Poor', () => {
  ['damp', 'moved'].forEach((id) => assert.equal(G.grade(ai(), me({ [id]: 'yes' }), 1).condition, 'Poor'));
});

test('small wear is Fair, or Poor when it is getting worse', () => {
  assert.equal(G.grade(ai({ wear: 'yes' }), NO, 1).condition, 'Fair');
  const r = G.grade(ai({ wear: 'yes' }), me({ worse: 'yes' }), 1);
  assert.equal(r.condition, 'Poor'); assert.match(r.reason, /getting worse/);
});

test('getting worse with nothing visible is Fair, and asks for a closer photo', () => {
  const r = G.grade(ai(), me({ worse: 'yes' }), 1);
  assert.equal(r.condition, 'Fair'); assert.equal(r.closerPhoto, true);
});

test('an unclear photo asks once for another, then says it can’t tell', () => {
  assert.equal(G.grade(ai({ clear: 'no' }), NO, 1).status, 'more_photo');
  const r = G.grade(ai({ clear: 'no' }), NO, 2);
  assert.equal(r.status, 'cant_tell'); assert.equal(r.condition, null);
});

test('a warning sign is not lost because the photo is poor', () => {
  assert.equal(G.grade(ai({ clear: 'no', loose: 'yes' }), NO, 1).condition, 'Critical');
  assert.equal(G.grade(ai({ clear: 'no', crack: 'yes' }), NO, 1).condition, 'Poor');
});

test('after two photos, an unanswered urgent check is can’t tell and a serious one is Fair at best', () => {
  assert.equal(G.grade(ai({ leaning: 'cant_tell' }), NO, 1).status, 'more_photo');
  assert.equal(G.grade(ai({ leaning: 'cant_tell' }), NO, 2).status, 'cant_tell');
  const r = G.grade(ai({ wet: 'cant_tell' }), NO, 2);
  assert.equal(r.condition, 'Fair'); assert.deepEqual(r.unchecked, ['damp']);
});

test('not sure, or no answer, about falling adds the keep clear line', () => {
  assert.equal(G.grade(ai(), me({ fall: 'not_sure' }), 1).keepClear, true);
  assert.equal(G.grade(ai(), {}, 1).keepClear, true);
  assert.equal(G.grade(ai(), me({ fall: 'yes' }), 1).keepClear, false);
});

test('missing or odd AI answers count as can’t tell, and a reply with no checks is refused', () => {
  const r = G.read({ checks: { clear: 'Yes', leaning: 'maybe', loose: true, rust: false } });
  assert.equal(r.checks.clear, 'yes'); assert.equal(r.checks.leaning, 'cant_tell'); assert.equal(r.checks.loose, 'yes'); assert.equal(r.checks.rust, 'no'); assert.equal(r.checks.wet, 'cant_tell');
  [null, 'x', {}, { checks: [] }, { checks: 'yes' }, { condition: 'Good' }].forEach((x) => assert.equal(G.read(x), null));
});

test('two photos: a yes in either counts, and a no beats can’t tell', () => {
  const c = G.combine(ai({ leaning: 'cant_tell', loose: 'yes', rust: 'cant_tell' }), ai({ rust: 'cant_tell' })).checks;
  assert.equal(c.leaning, 'no'); assert.equal(c.loose, 'yes'); assert.equal(c.rust, 'cant_tell');
});

test('a no from an unclear photo doesn’t clear a check the second photo couldn’t answer', () => {
  const r = G.grade(G.combine(ai({ clear: 'no' }), ai({ loose: 'cant_tell' })), NO, 2);
  assert.equal(r.status, 'cant_tell');
});

test('a problem outside the checks is never Good', () => {
  const saw = (s) => G.grade(Object.assign(ai(), { seen: [s] }), NO, 1).condition;
  assert.equal(saw('Small round holes in the skirting'), 'Fair'); assert.equal(saw('No mortar in several joints'), 'Fair'); assert.equal(saw('None of the roof screws are in place'), 'Fair');
  ['None', 'No visible damage', 'No problems seen'].forEach((s) => assert.equal(saw(s), 'Good', s));
});

test('the reason reads as a sentence', () => {
  assert.equal(G.grade(ai({ crack: 'yes' }), me({ worse: 'yes' }), 1).reason, 'Poor, because there’s a wide or long crack and you said it’s getting worse.');
});

/* Every mix of answers within the groups that matter, 1 and 2 photos */
test('every combination: always a result, never Good with a warning or a gap, and a worse answer never lowers the grade', () => {
  const V = ['no', 'cant_tell', 'yes'], P = ['no', 'not_sure', 'yes'];
  const rank = (r) => (r.status === 'graded' ? LEVELS.indexOf(r.condition) : null);
  let n = 0;
  for (const clear of V) for (const u of V) for (const s of V) for (const w of V)
    for (const worse of P) for (const fall of P) for (const damp of P) for (const moved of P) for (const photos of [1, 2]) {
      const a = { clear, leaning: u, crack: s, wear: w }, p = { worse, fall, damp, moved };
      const r = G.grade(ai(a), p, photos); n++;
      assert.ok(['graded', 'more_photo', 'cant_tell'].includes(r.status));
      if (photos === 2) assert.notEqual(r.status, 'more_photo');
      if (r.status === 'graded') { assert.ok(LEVELS.includes(r.condition)); assert.ok(r.reason.startsWith(r.condition + ', because ')); }
      if (r.condition === 'Good') assert.ok(clear === 'yes' && u === 'no' && s === 'no' && w !== 'yes' && ![worse, fall, damp, moved].includes('yes'));
      if (rank(r) === null) continue;
      for (const k of ['leaning', 'crack', 'wear']) { const q = G.grade(ai({ ...a, [k]: 'yes' }), p, photos); assert.ok(rank(q) !== null && rank(q) >= rank(r)); }
      for (const k of ['worse', 'fall', 'damp', 'moved']) { const q = G.grade(ai(a), { ...p, [k]: 'yes' }, photos); assert.ok(rank(q) !== null && rank(q) >= rank(r)); }
    }
  assert.equal(n, 13122);
});

test('the prompt lists every check and never asks the AI for a grade', () => {
  G.CHECKS.forEach((c) => assert.ok(G.SYSTEM.includes(c.ask) && G.SYSTEM.includes('"' + c.id + '"')));
  LEVELS.forEach((l) => assert.ok(!new RegExp('\\b' + l + '\\b').test(G.SYSTEM)));
});
