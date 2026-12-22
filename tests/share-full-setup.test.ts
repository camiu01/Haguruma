/**
 * @file share-full-setup.test.ts
 * @brief A decoded hash replaces the whole setup, including fields the codec omits at default.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { defaultState, state } from '../src/core/state/app-state';
import { applyFullSetup, decodeState, encodeState } from '../src/core/share/share-utils';
import { formatDelta } from '../src/components/sensitivity-tool';

beforeEach(() => {
	Object.assign(state, structuredClone(defaultState));
});

describe('applyFullSetup', () => {
	it('resets a dyno curve and dynamics settings missing from the snapshot', () => {
		const before = encodeState(state);
		state.torqueCurvePoints = [{ rpm: 1000, torqueNm: 90 }, { rpm: 6000, torqueNm: 200 }];
		state.dynamics.abs = false;
		state.dynamics.shiftTimesS = [0.2];
		const after = encodeState(state);
		expect(applyFullSetup(decodeState(before))).toBe(true);
		expect(state.torqueCurvePoints).toBeNull();
		expect(state.dynamics).toEqual(defaultState.dynamics);
		applyFullSetup(decodeState(after));
		expect(state.torqueCurvePoints).toHaveLength(2);
		expect(state.dynamics.abs).toBe(false);
		expect(state.dynamics.shiftTimesS).toEqual([0.2]);
	});

	it('leaves the state alone for an empty hash', () => {
		state.dynamics.abs = false;
		expect(applyFullSetup(decodeState(''))).toBe(false);
		expect(state.dynamics.abs).toBe(false);
	});
});

describe('formatDelta', () => {
	it('signs values and hides the sign of a rounded zero', () => {
		expect(formatDelta(1.25, 1, '%')).toMatch(/^\+1\.[23]%$/);
		expect(formatDelta(-40, 0, ' rpm')).toBe('−40 rpm');
		expect(formatDelta(-0.01, 1, '%')).toBe('0.0%');
		expect(formatDelta(null, 1, '%')).toBe('—');
	});
});
