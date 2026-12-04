/**
 * @file swap-events.ts
 * @brief Swap button: exchange the primary and comparison setups.
 */
import { state } from '../../core/state/app-state';
import { encodeState } from '../../core/share/share-utils';
import { swapSetups } from '../../core/state/setup-swap';
import type { ElementRefs } from '../dom/element-refs';
import { applyHashState } from './share-events';

/**
 * @brief Bind the swap button; the swapped state goes through the share codec so every input re-syncs.
 * @param refs Cached DOM handles.
 * @param render Full refresh callback.
 * @return Nothing.
 */
export const bindSwapSetups = (refs: ElementRefs, render: () => void): void => {
	document.getElementById('btn-swap-setups')?.addEventListener('click', () => {
		if (!state.compareEnabled) return;
		if (applyHashState(refs, render, encodeState(swapSetups({ ...state, graphWindow: null })))) render();
	});
};
