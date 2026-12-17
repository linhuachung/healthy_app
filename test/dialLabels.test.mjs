import assert from 'node:assert/strict';
import test from 'node:test';
import { placeDialLabels } from '../src/features/diary/dialLabels.ts';

test('nhãn giờ ngang số lớn được đẩy lên trên số, hai bên đều thụt vào', () => {
  // Cung 580/2200 kcal: nhãn nằm bên trái, đúng tầm con số "1,620".
  const [left, right] = placeDialLabels([
    { id: 'a', x: 122, y: 162 },
    { id: 'b', x: 318, y: 160 },
  ]);
  assert.deepEqual([left.x, left.y], [144, 110]);
  assert.deepEqual([right.x, right.y], [296, 110]);
});

test('nhãn ngoài tầm con số giữ nguyên chỗ', () => {
  const labels = [
    { id: 'a', x: 150, y: 230 },
    { id: 'b', x: 220, y: 61 },
  ];
  assert.deepEqual(placeDialLabels(labels), labels);
});

test('hai nhãn bị đẩy vào cùng một chỗ thì chỉ giữ nhãn đầu', () => {
  const placed = placeDialLabels([
    { id: 'a', x: 122, y: 180 },
    { id: 'b', x: 121, y: 140 },
  ]);
  assert.deepEqual(placed.map((l) => l.id), ['a']);
});
