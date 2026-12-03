import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAssessment,
  sortTasksByAssessment
} from '../utils/smartAssessment.js';

const PAST = '2020-01-01';   // always overdue -> deadline score 40
const FUTURE = '2099-12-31'; // far future -> deadline score 5
const NONE = '';

test('calculateAssessment returns zero score and Already Completed for completed tasks', () => {
  const task = { completed: true, priority: 'high', difficulty: 'hard', dueDate: PAST };
  const result = calculateAssessment(task);
  assert.equal(result.score, 0);
  assert.equal(result.priorityScore, 0);
  assert.equal(result.difficultyScore, 0);
  assert.equal(result.deadlineScore, 0);
  assert.equal(result.recommendation, 'Already Completed');
});

test('calculateAssessment scores overdue high-priority hard task as Complete Immediately', () => {
  const task = { completed: false, priority: 'high', difficulty: 'hard', dueDate: PAST };
  const result = calculateAssessment(task);
  assert.equal(result.priorityScore, 40);
  assert.equal(result.difficultyScore, 20);
  assert.equal(result.deadlineScore, 40);
  assert.equal(result.score, 100);
  assert.equal(result.recommendation, 'Complete Immediately');
});

test('calculateAssessment scores overdue high-priority medium task as Complete Immediately', () => {
  const task = { completed: false, priority: 'high', difficulty: 'medium', dueDate: PAST };
  const result = calculateAssessment(task);
  assert.equal(result.score, 95);
  assert.equal(result.recommendation, 'Complete Immediately');
});

test('calculateAssessment scores far-future medium-priority easy task as Plan This Task', () => {
  const task = { completed: false, priority: 'medium', difficulty: 'easy', dueDate: FUTURE };
  const result = calculateAssessment(task);
  assert.equal(result.priorityScore, 25);
  assert.equal(result.difficultyScore, 10);
  assert.equal(result.deadlineScore, 5);
  assert.equal(result.score, 40);
  assert.equal(result.recommendation, 'Plan This Task');
});

test('calculateAssessment scores far-future low-priority easy task as Can Wait', () => {
  const task = { completed: false, priority: 'low', difficulty: 'easy', dueDate: FUTURE };
  const result = calculateAssessment(task);
  assert.equal(result.priorityScore, 10);
  assert.equal(result.difficultyScore, 10);
  assert.equal(result.deadlineScore, 5);
  assert.equal(result.score, 25);
  assert.equal(result.recommendation, 'Can Wait');
});

test('calculateAssessment treats missing due date as zero deadline score', () => {
  const task = { completed: false, priority: 'high', difficulty: 'hard', dueDate: NONE };
  const result = calculateAssessment(task);
  assert.equal(result.deadlineScore, 0);
  assert.equal(result.score, 60);
  assert.equal(result.recommendation, 'Complete Soon');
});

test('calculateAssessment normalizes case-insensitive priority and difficulty', () => {
  const upper = { completed: false, priority: 'HIGH', difficulty: 'HARD', dueDate: PAST };
  const lower = { completed: false, priority: 'high', difficulty: 'hard', dueDate: PAST };
  assert.equal(calculateAssessment(upper).score, calculateAssessment(lower).score);
});

test('sortTasksByAssessment returns tasks in descending score order', () => {
  const tasks = [
    { id: 'a', completed: false, priority: 'low', difficulty: 'easy', dueDate: FUTURE },
    { id: 'b', completed: false, priority: 'high', difficulty: 'hard', dueDate: PAST },
    { id: 'c', completed: false, priority: 'medium', difficulty: 'medium', dueDate: FUTURE },
    { id: 'd', completed: true, priority: 'high', difficulty: 'hard', dueDate: PAST }
  ];
  const sorted = sortTasksByAssessment(tasks);
  const scores = sorted.map((t) => calculateAssessment(t).score);
  for (let i = 1; i < scores.length; i++) {
    assert.ok(scores[i - 1] >= scores[i], `expected ${scores[i - 1]} >= ${scores[i]}`);
  }
  assert.equal(sorted[0].id, 'b');
  assert.equal(sorted[sorted.length - 1].id, 'd');
});

test('sortTasksByAssessment does not mutate the input array', () => {
  const tasks = [
    { id: 'a', completed: false, priority: 'low', difficulty: 'easy', dueDate: FUTURE },
    { id: 'b', completed: false, priority: 'high', difficulty: 'hard', dueDate: PAST }
  ];
  const orderBefore = tasks.map((t) => t.id);
  sortTasksByAssessment(tasks);
  assert.deepEqual(tasks.map((t) => t.id), orderBefore);
});
