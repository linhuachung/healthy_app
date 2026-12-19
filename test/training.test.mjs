import assert from 'node:assert/strict';
import test from 'node:test';
import { strings } from '../src/i18n/index.ts';
import { weekStart } from '../src/domain/shared/dates.ts';
import { EXERCISES, exercise, nextOption } from '../src/domain/training/exercises.ts';
import { buildPlan, nextDay } from '../src/domain/training/plan.ts';
import { advise } from '../src/domain/training/progress.ts';
import { finishSession, startSession } from '../src/domain/training/session.ts';

const goals = ['bulk', 'cut', 'lean', 'maintain'];
const days = [3, 4, 5, 6];
const places = ['gym', 'home'];
const item = { id: 'bench', base: 'bench', sets: 3, min: 8, max: 12, rest: 90 };
const done = (id, sets, dayId = 'full_a') => ({ id: 's', startedAt: 0, finishedAt: 1, dayId, exercises: [{ id, planned: sets.length, sets }] });

test('bài nào cũng có tên và hướng dẫn ở cả hai ngôn ngữ', () => {
  for (const e of EXERCISES) for (const lang of ['vi', 'en']) assert.equal(strings[lang].exercises[e.id]?.filter(Boolean).length, 2, `${lang} ${e.id}`);
});

test('mọi lịch: đủ số buổi, không lặp bài trong buổi, đúng chỗ tập', () => {
  for (const goal of goals)
    for (const n of days)
      for (const place of places) {
        const plan = buildPlan(goal, n, place);
        assert.equal(plan.length, n);
        assert.equal(new Set(plan.map((d) => d.id)).size, n);
        for (const day of plan) {
          assert.ok(day.items.length >= 3, `${goal} ${n} ${place} ${day.id}: ${day.items.length}`);
          assert.equal(new Set(day.items.map((x) => x.id)).size, day.items.length);
          for (const x of day.items) assert.ok(exercise(x.id).places.includes(place), x.id);
        }
      }
});

test('tăng cơ ở gym: ngực, lưng, đùi đủ khoảng 10 set một tuần', () => {
  const groups = { ngực: ['hpush', 'incline'], lưng: ['vpull', 'hpull'], đùi: ['squat', 'lunge', 'quad', 'hinge', 'ham'] };
  for (const n of days) {
    const items = buildPlan('bulk', n, 'gym').flatMap((d) => d.items);
    for (const [name, patterns] of Object.entries(groups)) {
      const sets = items.filter((x) => patterns.includes(exercise(x.id).pattern)).reduce((s, x) => s + x.sets, 0);
      assert.ok(sets >= 9, `${n} buổi, ${name}: ${sets}`);
    }
  }
});

test('đổi bài thì lịch nhớ, và chỉ đổi sang bài cùng nhóm', () => {
  const next = nextOption('bench', 'gym', ['bench']);
  assert.equal(exercise(next).pattern, 'hpush');
  assert.notEqual(next, 'bench');
  assert.ok(buildPlan('lean', 3, 'gym', { bench: next })[0].items.some((x) => x.id === next && x.base === 'bench'));
});

test('đủ rep mọi set thì tăng tạ, thiếu thì giữ', () => {
  assert.equal(advise(item, []).advice, 'first');
  const up = advise(item, [done('bench', [{ kg: 40, reps: 12 }, { kg: 40, reps: 12 }, { kg: 40, reps: 12 }])]);
  assert.deepEqual([up.advice, up.sets[0]], ['up', { kg: 42.5, reps: 8 }]);
  const pyramid = advise(item, [done('bench', [{ kg: 62.5, reps: 12 }, { kg: 62.5, reps: 12 }, { kg: 60, reps: 12 }])]);
  assert.deepEqual(pyramid.sets.map((s) => s.kg), [65, 65, 62.5]);
  const pullUp = advise({ ...item, id: 'pull_up' }, [done('pull_up', [{ kg: 5, reps: 12 }, { kg: 5, reps: 12 }, { kg: 0, reps: 12 }])]);
  assert.deepEqual(pullUp.sets.map((s) => s.kg), [7.5, 7.5, 0], 'set không đeo tạ thì không tự thêm tạ');
  const more = advise(item, [done('bench', [{ kg: 40, reps: 10 }, { kg: 40, reps: 9 }, { kg: 40, reps: 8 }])]);
  assert.deepEqual([more.advice, more.sets[2]], ['more', { kg: 40, reps: 8 }]);
  assert.equal(advise(item, [done('bench', [{ kg: 40, reps: 8 }, { kg: 40, reps: 6 }])]).advice, 'hold');
});

test('lưu buổi tập chỉ giữ set đã tick', () => {
  const day = buildPlan('lean', 3, 'gym')[0];
  const active = startSession(day, [], 'a', 1000);
  assert.equal(finishSession(active, 2000), null);
  active.exercises[0].sets[0] = { kg: '42,5', reps: '10', done: true };
  const session = finishSession(active, 2000);
  assert.deepEqual(session.exercises, [{ id: day.items[0].id, planned: 3, sets: [{ kg: 42.5, reps: 10 }] }]);
});

test('buổi tiếp theo nối theo buổi vừa tập', () => {
  const plan = buildPlan('lean', 3, 'gym');
  assert.equal(nextDay(plan, []), 0);
  assert.equal(nextDay(plan, [done('bench', [], 'full_c')]), 0);
  assert.equal(nextDay(plan, [done('bench', [], 'full_a')]), 1);
});

test('tuần bắt đầu từ thứ Hai', () => {
  const sunday = new Date(2026, 11, 13, 20).getTime();
  assert.deepEqual([new Date(weekStart(sunday)).getDay(), new Date(weekStart(sunday)).getDate()], [1, 7]);
});

test('buổi dưới một nửa số set là buổi ngắn', async () => {
  const { isShort } = await import('../src/domain/training/session.ts');
  const active = (done, total) => ({ exercises: [{ sets: Array.from({ length: total }, (_, i) => ({ kg: '', reps: '', done: i < done })) }] });
  assert.deepEqual([isShort(active(1, 18)), isShort(active(8, 18)), isShort(active(9, 18)), isShort(active(18, 18)), isShort({ exercises: [] })], [true, true, false, false, false]);
});

test('bài không dùng tạ không bao giờ nhận câu "chọn mức tạ"', () => {
  const noWeight = EXERCISES.filter((e) => e.kind !== 'weight');
  assert.ok(noWeight.length > 5);
  for (const e of noWeight) for (const t of [strings.vi, strings.en]) assert.doesNotMatch(t.train.adviceFor[e.kind].first, /mức tạ|weight/);
});
