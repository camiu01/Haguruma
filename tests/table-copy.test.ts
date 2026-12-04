/**
 * @file table-copy.test.ts
 * @brief TSV serialization of the gear breakdown table.
 */
import { describe, expect, it } from 'vitest';
import { tableToCsv, tableToTsv } from '../src/services/events/table-copy-events';

/**
 * @brief Minimal cell stub: text plus an optional help-dot child.
 * @param text Cell text without the help dot.
 * @param dot Help-dot text appended to the cell.
 * @return Element-like stub.
 */
const cell = (text: string, dot = ''): Element => {
	const stub = {
		textContent: text + dot,
		cloneNode: () => stub,
		querySelectorAll: () => (dot ? [{ remove: () => { stub.textContent = text; } }] : []),
	};
	return stub as unknown as Element;
};

/**
 * @brief Table stub from a matrix of cells.
 * @param rows Cells per row.
 * @return Table-like stub.
 */
const table = (rows: Element[][]): HTMLTableElement => ({ rows: rows.map((cells) => ({ cells })) }) as unknown as HTMLTableElement;

describe('tableToTsv', () => {
	it('joins cells with tabs, strips help dots and collapses whitespace', () => {
		const tsv = tableToTsv(table([
			[cell('Gear'), cell('Top Speed\n (km/h)'), cell('Shift ', '?')],
			[cell('1'), cell(' 62.4 '), cell('LIMIT')],
		]));
		expect(tsv).toBe('Gear\tTop Speed (km/h)\tShift\n1\t62.4\tLIMIT');
	});

	it('drops empty rows', () => {
		expect(tableToTsv(table([[cell('A')], [cell(' '), cell('')]]))).toBe('A');
	});
});

describe('tableToCsv', () => {
	it('quotes cells holding commas or quotes', () => {
		expect(tableToCsv(table([[cell('a'), cell('b,c')], [cell('say "hi"'), cell('1')]]))).toBe('a,"b,c"\r\n"say ""hi""",1');
	});
});
