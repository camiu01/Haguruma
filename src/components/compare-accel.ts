/**
 * @file compare-accel.ts
 * @brief Side-by-side acceleration readout of the primary (A) and comparison (B) setups.
 */
import { t } from '../core/i18n/language';
import type { DictKey } from '../core/i18n/dictionaries';
import { simulateAcceleration, type SimResult } from '../core/math/accel-math';
import { state } from '../core/state/app-state';
import { comparisonSimInput, primarySimInput } from '../core/state/dynamics-input';

/** Solver results of both setups. */
interface AccelPair {
	a: SimResult | null;
	b: SimResult | null;
}

/** Physical inputs of the cached pair. */
let cacheKey = '';

/** Cached results for the current inputs. */
let cache: AccelPair = { a: null, b: null };

/**
 * @brief Simulate both setups only when a physical input changed.
 * @return Results of both setups.
 */
const accelPair = (): AccelPair => {
	const a = primarySimInput();
	const b = comparisonSimInput();
	const key = JSON.stringify([a, b]);
	if (key !== cacheKey) {
		cacheKey = key;
		cache = { a: simulateAcceleration(a), b: b ? simulateAcceleration(b) : null };
	}
	return cache;
};

/**
 * @brief Describe one split as `A 9.01 · B 8.54 s (−0.47)`.
 * @param a Primary time in seconds, null when never reached.
 * @param b Comparison time in seconds, null when never reached.
 * @return Display string; the delta is B minus A and needs both times.
 */
export const describeSplit = (a: number | null, b: number | null): string => {
	const text = (v: number | null): string => (v === null ? '—' : v.toFixed(2));
	const base = `A ${text(a)} · B ${text(b)} s`;
	if (a === null || b === null) {
		return base;
	}
	const delta = Math.round((b - a) * 100) / 100;
	const sign = delta > 0 ? '+' : delta < 0 ? '−' : '';
	return `${base} (${sign}${Math.abs(delta).toFixed(2)})`;
};

/**
 * @brief Build one labeled readout row.
 * @param key Dictionary key of the split.
 * @param text Readout text.
 * @return Row element.
 */
const buildRow = (key: DictKey, text: string): HTMLElement => {
	const row = document.createElement('div');
	row.className = 'flex justify-between font-mono fs-small';
	const label = document.createElement('span');
	label.className = 'text-text-dim';
	label.textContent = t(key);
	const value = document.createElement('span');
	value.className = 'text-text-output tabular-nums';
	value.textContent = text;
	row.append(label, value);
	return row;
};

/**
 * @brief Repaint the acceleration comparison; empty while comparison is off.
 * @return void
 */
export const renderCompareAccel = (): void => {
	const box = document.getElementById('comp-accel');
	if (!box) {
		return;
	}
	box.replaceChildren();
	if (!state.compareEnabled) {
		return;
	}
	const { a, b } = accelPair();
	const title = document.createElement('div');
	title.className = 'font-mono fs-tiny uppercase tracking-wider text-text-muted';
	title.textContent = t('compare.accel');
	const mph = state.unit === 'mph';
	const first = (r: SimResult | null): number | null => (r ? (mph ? r.t060mphS : r.time0To100S) : null);
	box.append(
		title,
		buildRow(mph ? 'kpi.mph60' : 'kpi.time0to100', describeSplit(first(a), first(b))),
		buildRow(mph ? 'kpi.quarterMile' : 'kpi.m400', describeSplit(a?.quarterMileS ?? null, b?.quarterMileS ?? null)),
	);
};
