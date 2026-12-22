/**
 * @file setup-tools.test.ts
 * @brief Primary/comparison swap and target-speed final drive.
 */
import { describe, expect, it } from 'vitest';
import { defaultState } from '../src/core/state/app-state';
import { swapSetups } from '../src/core/state/setup-swap';
import { calculateSpeed, finalDriveForSpeed } from '../src/core/math/speed-math';

describe('swapSetups', () => {
	it('exchanges paired fields and is its own inverse', () => {
		const base = { ...structuredClone(defaultState), primaryFd: 3.9, compFd: 4.3, gears: [3, 2, 1], compGears: [3.5, 2.1] };
		const swapped = swapSetups(base);
		expect(swapped.primaryFd).toBe(4.3);
		expect(swapped.compGears).toEqual([3, 2, 1]);
		expect(base.primaryFd).toBe(3.9);
		expect(swapSetups(swapped)).toEqual(base);
	});

	it('drops the dyno curve instead of giving it to the other car', () => {
		const base = { ...structuredClone(defaultState), torqueCurvePoints: [{ rpm: 1000, torqueNm: 90 }, { rpm: 6000, torqueNm: 200 }] };
		expect(swapSetups(base).torqueCurvePoints).toBeNull();
		expect(base.torqueCurvePoints).toHaveLength(2);
	});
});

describe('finalDriveForSpeed', () => {
	it('puts the tallest gear at the limiter on the target speed', () => {
		const fd = finalDriveForSpeed(250, [3.2, 1.0, 0.8], 1.95, 7000);
		expect(calculateSpeed(7000, 0.8, fd, 1.95)).toBeCloseTo(250, 6);
	});

	it('handles mph targets and rejects invalid input', () => {
		const fd = finalDriveForSpeed(150, [0.8], 1.95, 7000, 'mph');
		expect(calculateSpeed(7000, 0.8, fd, 1.95, 'mph')).toBeCloseTo(150, 6);
		expect(finalDriveForSpeed(0, [0.8], 1.95, 7000)).toBe(0);
		expect(finalDriveForSpeed(200, [], 1.95, 7000)).toBe(0);
	});
});
