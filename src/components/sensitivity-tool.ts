/**
 * @file sensitivity-tool.ts
 * @brief Tools card ranking the effect of a +5% change on each setup input.
 */
import { t } from '../core/i18n/language';
import type { DictKey } from '../core/i18n/dictionaries';
import { setupSensitivity, type SensitivityInput, type SensitivityRow } from '../core/math/setup-sensitivity';
import { primarySimInput } from '../core/state/dynamics-input';
import { buildToolShell } from './card/accordion-shell';

/** Row label per probed input. */
const INPUT_KEYS: Record<SensitivityInput, DictKey> = {
	gears: 'sens.gears', fd: 'sens.fd', tire: 'sens.tire', mass: 'sens.mass', grip: 'sens.grip',
};

/** Column headers after the input name. */
const HEADERS: DictKey[] = ['sens.input', 'kpi.topSpeed', 'kpi.time0to100', 'sens.shift'];

/** Inputs of the cached report. */
let cacheKey = '';

/** Cached report for the current inputs. */
let cacheRows: SensitivityRow[] = [];

/**
 * @brief Inject the sensitivity card into its mount point.
 * @param host Mount element hosting the card.
 * @return void
 */
export const injectSensitivityShell = (host: HTMLElement): void => {
	const caption = document.createElement('p');
	caption.className = 'mono-note';
	caption.setAttribute('data-i18n', 'sens.caption');
	caption.textContent = t('sens.caption');
	const table = document.createElement('table');
	table.className = 'w-full text-left font-mono fs-small';
	const head = table.createTHead().insertRow();
	HEADERS.forEach((key, i) => {
		const th = document.createElement('th');
		th.scope = 'col';
		th.className = i === 0 ? 'th th--lead' : 'th th--right';
		th.setAttribute('data-i18n', key);
		th.textContent = t(key);
		head.appendChild(th);
	});
	table.createTBody().id = 'sensitivity-body';
	const body = document.createDocumentFragment();
	body.append(caption, table);
	host.replaceChildren(buildToolShell({
		id: 'sensitivity', title: 'sens.title', note: 'sens.note', body, bodyClass: 'flex flex-col gap-3',
	}));
};

/**
 * @brief Format a signed value, treating a rounded zero as unsigned.
 * @param value Signed number, null when unavailable.
 * @param digits Decimal places.
 * @param unit Suffix appended to the number.
 * @return Display string.
 */
export const formatDelta = (value: number | null, digits: number, unit: string): string => {
	if (value === null || !Number.isFinite(value)) {
		return '—';
	}
	const text = Math.abs(value).toFixed(digits);
	const sign = Number(text) === 0 ? '' : value > 0 ? '+' : '−';
	return `${sign}${text}${unit}`;
};

/**
 * @brief Rank the current setup, simulating only when a physical input changed.
 * @return Sensitivity rows, empty when the tire or engine curve is unusable.
 */
const currentRows = (): SensitivityRow[] => {
	const input = primarySimInput();
	const key = JSON.stringify(input);
	if (key !== cacheKey) {
		cacheKey = key;
		cacheRows = input.curve && input.circM > 0 ? setupSensitivity(input) : [];
	}
	return cacheRows;
};

/**
 * @brief Repaint the ranked rows for the live primary setup.
 * @return void
 */
export const renderSensitivity = (): void => {
	const body = document.getElementById('sensitivity-body') as HTMLTableSectionElement | null;
	if (!body) {
		return;
	}
	body.replaceChildren();
	for (const row of currentRows()) {
		const tr = body.insertRow();
		const cells = [
			t(INPUT_KEYS[row.input]),
			formatDelta(row.topSpeedDeltaPercent, 1, '%'),
			formatDelta(row.accelDeltaPercent, 1, '%'),
			formatDelta(row.shiftDeltaRpm, 0, ' rpm'),
		];
		cells.forEach((text, i) => {
			const td = tr.insertCell();
			td.className = i === 0 ? 'td td--lead' : 'td td--right';
			td.textContent = text;
		});
	}
};
