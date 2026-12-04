/**
 * @file shortcuts-dialog.ts
 * @brief Keyboard shortcuts overlay (native dialog) opened by the header button or `?`.
 */
import type { DictKey } from '../core/i18n/dictionaries';

/** Key combination and the i18n key describing it. */
const SHORTCUTS: ReadonlyArray<readonly [string, DictKey]> = [
	['Ctrl+Z', 'shortcuts.undo'],
	['Ctrl+Y · Ctrl+Shift+Z', 'shortcuts.redo'],
	['+ · −', 'shortcuts.zoom'],
	['0 · Home', 'shortcuts.reset'],
	['← · →', 'shortcuts.crosshair'],
	['Esc', 'shortcuts.esc'],
	['?', 'shortcuts.help'],
];

/**
 * @brief Build one shortcut row.
 * @param keys Key combination.
 * @param label Description key.
 * @return Row element.
 */
const buildRow = (keys: string, label: DictKey): HTMLElement => {
	const row = document.createElement('div');
	row.className = 'shortcuts-row';
	const kbd = document.createElement('kbd');
	kbd.textContent = keys;
	const desc = document.createElement('span');
	desc.dataset.i18n = label;
	row.append(kbd, desc);
	return row;
};

/**
 * @brief Append the dialog to the body (before applyI18n runs).
 * @return Nothing.
 */
export const injectShortcutsDialog = (): void => {
	const dialog = document.createElement('dialog');
	dialog.id = 'shortcuts-dialog';
	dialog.className = 'shortcuts-dialog';
	dialog.setAttribute('aria-labelledby', 'shortcuts-title');
	const title = document.createElement('h2');
	title.id = 'shortcuts-title';
	title.className = 'card-title';
	title.dataset.i18n = 'shortcuts.title';
	const close = document.createElement('button');
	close.type = 'button';
	close.className = 'btn btn--sm';
	close.dataset.i18n = 'shortcuts.close';
	close.addEventListener('click', () => dialog.close());
	dialog.append(title, ...SHORTCUTS.map(([k, l]) => buildRow(k, l)), close);
	dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
	document.body.appendChild(dialog);
};

/**
 * @brief True when the event comes from a text-entry control.
 * @param target Event target.
 * @return Whether typing `?` there must be left alone.
 */
const isTyping = (target: EventTarget | null): boolean =>
	target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * @brief Bind the header button and the `?` key.
 * @return Nothing.
 */
export const bindShortcutsDialog = (): void => {
	const dialog = document.getElementById('shortcuts-dialog') as HTMLDialogElement | null;
	if (!dialog) return;
	const open = (): void => { if (!dialog.open) dialog.showModal(); };
	document.getElementById('btn-shortcuts')?.addEventListener('click', open);
	document.addEventListener('keydown', (e) => {
		if (e.key === '?' && !e.ctrlKey && !e.metaKey && !isTyping(e.target)) {
			e.preventDefault();
			open();
		}
	});
};
