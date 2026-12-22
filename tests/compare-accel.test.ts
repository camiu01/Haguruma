/**
 * @file compare-accel.test.ts
 * @brief Comparison acceleration inputs, per-layout efficiency and split text.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { describeSplit } from '../src/components/compare-accel';
import { simulateAcceleration } from '../src/core/math/accel-math';
import { defaultState, state } from '../src/core/state/app-state';
import { compDrivetrainEff, comparisonSimInput, primarySimInput } from '../src/core/state/dynamics-input';
import { swapSetups } from '../src/core/state/setup-swap';

beforeEach(() => {
	Object.assign(state, structuredClone(defaultState), { compTire: defaultState.primaryTire, compFd: defaultState.primaryFd });
});

describe('comparisonSimInput', () => {
	it('matches the primary run for identical setups', () => {
		expect(simulateAcceleration(comparisonSimInput()!)).toEqual(simulateAcceleration(primarySimInput()));
	});

	it('is slower on a wet road and null for an invalid tire', () => {
		state.compRunningGear.roadFrictionCoefficient = 0.7;
		expect(simulateAcceleration(comparisonSimInput()!).time0To100S!)
			.toBeGreaterThan(simulateAcceleration(primarySimInput()).time0To100S!);
		state.compTire = 'x';
		expect(comparisonSimInput()).toBeNull();
	});
});

describe('compDrivetrainEff', () => {
	it('shares a custom primary value only for the same layout', () => {
		state.drivetrainEff = 0.88;
		expect(compDrivetrainEff()).toBe(0.88);
		state.compRunningGear.drivetrainLayout = 'AWD';
		expect(compDrivetrainEff()).toBe(0.8);
		expect(swapSetups(state).drivetrainEff).toBe(0.8);
	});
});

describe('describeSplit', () => {
	it('prints both times with a signed B minus A delta', () => {
		expect(describeSplit(9.01, 8.54)).toBe('A 9.01 · B 8.54 s (−0.47)');
		expect(describeSplit(9, 9)).toBe('A 9.00 · B 9.00 s (0.00)');
		expect(describeSplit(9, null)).toBe('A 9.00 · B — s');
	});
});
