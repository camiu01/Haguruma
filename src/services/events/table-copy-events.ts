/**
 * @file table-copy-events.ts
 * @brief Copy the gear breakdown table as TSV or download it as CSV.
 */
import { writeClipboard } from './share-events';

/** Milliseconds the confirmation icon stays visible. */
const FEEDBACK_MS = 1500;

/**
 * @brief Space out badge children, collapse whitespace and drop help dots.
 * @param cell Header or data cell.
 * @return Clean single-line text.
 */
const cellText = (cell: Element): string => {
	const clone = cell.cloneNode(true) as Element;
	clone.querySelectorAll('.help-dot').forEach((dot) => dot.remove());
	const parts = clone.childNodes ? Array.from(clone.childNodes, (node) => node.textContent ?? '') : [clone.textContent ?? ''];
	return parts.join(' ').replace(/\s+/g, ' ').replace(/\( | \)/g, (m) => m.trim()).trim();
};

/**
 * @brief Read a table (header + body) as a matrix of clean cell texts.
 * @param table Table element.
 * @return Non-empty rows.
 */
export const tableRows = (table: HTMLTableElement): string[][] =>
	Array.from(table.rows)
		.map((row) => Array.from(row.cells).map(cellText))
		.filter((cells) => cells.some((c) => c !== ''));

/**
 * @brief Serialize a table as TSV.
 * @param table Table element.
 * @return One line per row, cells joined by tabs.
 */
export const tableToTsv = (table: HTMLTableElement): string =>
	tableRows(table).map((cells) => cells.join('\t')).join('\n');

/**
 * @brief Serialize a table as RFC 4180 CSV.
 * @param table Table element.
 * @return CSV text with CRLF row breaks.
 */
export const tableToCsv = (table: HTMLTableElement): string =>
	tableRows(table)
		.map((cells) => cells.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(','))
		.join('\r\n');

/**
 * @brief Swap a button icon briefly to show the outcome.
 * @param btn Button holding a material icon.
 * @param ok Whether the action succeeded.
 * @param idle Icon to restore.
 * @return Nothing.
 */
const flashIcon = (btn: HTMLElement, ok: boolean, idle: string): void => {
	const icon = btn.querySelector('.material-symbols-outlined');
	if (!icon) return;
	icon.textContent = ok ? 'check' : 'error';
	window.setTimeout(() => { icon.textContent = idle; }, FEEDBACK_MS);
};

/**
 * @brief Save text as a file through a temporary object URL.
 * @param text File content.
 * @param name File name.
 * @return Nothing.
 */
const downloadText = (text: string, name: string): void => {
	const url = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }));
	const link = document.createElement('a');
	link.href = url;
	link.download = name;
	link.click();
	window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

/**
 * @brief Bind the copy and CSV buttons next to the breakdown title.
 * @return Nothing.
 */
export const bindTableCopy = (): void => {
	const table = document.querySelector<HTMLTableElement>('.table-scroll table');
	const copy = document.getElementById('btn-copy-table');
	const csv = document.getElementById('btn-download-table');
	if (!table) return;
	copy?.addEventListener('click', async () => flashIcon(copy, await writeClipboard(tableToTsv(table)), 'content_copy'));
	csv?.addEventListener('click', () => {
		downloadText(tableToCsv(table), 'haguruma-gears.csv');
		flashIcon(csv, true, 'download');
	});
};
