// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chaseSpeed, hitChance, reloadTime, turfOf, TURF } from './pirateWar.ts';

const coves = [{ x: 0, z: 0 }, { x: 500, z: 0 }, { x: 0, z: 500 }];

test('a ship is in the waters of the nearest other cove within reach', () => {
  assert.equal(turfOf(480, 10, 0, coves), 1);
  assert.equal(turfOf(10, 450, 1, coves), 2);
});

test('its own waters and the open sea belong to nobody', () => {
  assert.equal(turfOf(5, 5, 0, coves), -1);
  assert.equal(turfOf(250, 250, 0, coves), -1);
  assert.equal(turfOf(500 - TURF - 1, 0, 0, coves), -1);
});

test('the home side aims better', () => {
  assert.ok(hitChance(true) > hitChance(false));
  assert.ok(hitChance(false) > 0 && hitChance(true) < 1);
});

test('reloading takes a couple of seconds', () => {
  assert.equal(reloadTime(0), 1.7);
  assert.ok(reloadTime(1) > reloadTime(0) && reloadTime(1) < 3);
});

test('a chaser close behind is slower than you, one far behind catches up', () => {
  assert.equal(chaseSpeed(40), 33);
  assert.equal(chaseSpeed(150), 41);
});
