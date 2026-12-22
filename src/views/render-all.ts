/**
 * @file render-all.ts
 * @brief Single refresh entry for the plot, table and every live readout.
 */
import type { ElementRefs } from '../services/dom/element-refs';
import { renderGraph } from '../services/graph/graph-renderer';
import { renderTable } from '../components/gear-table';
import { renderCruise } from '../components/cruise-card';
import { renderCompareAccel } from '../components/compare-accel';
import { renderSensitivity } from '../components/sensitivity-tool';
import { updateTireSize } from '../components/tire-size-tool';
import { updateFitment } from '../components/fitment-tool';
import { updateTelemetry } from '../components/telemetry-tool';
import { updateGearLab } from '../components/gear-lab-tool';
import { renderSessionList } from '../components/session-tool';
import { applySetupLevel } from '../services/events/setup-level-events';
import { updateRunningGearReadouts } from '../components/running-gear-readouts';
import { syncEngineCsvStatus } from '../services/events/engine-events';
import { syncSetupControls } from '../components/setup-controls';
import { syncCompGearStack } from '../components/gear-list';
import { renderHeader } from '../components/header-bar';
import { renderPyrometer } from '../components/pyrometer-tool';
import { renderSetupGuide } from '../components/setup-guide';
import { syncDrawerDisplay } from '../services/events/drawer-display-events';
import { syncOpenAccordionHeights } from '../services/dom/accordion-height';
import { renderDynamics } from '../components/dynamics-tool';
import { syncActiveDiffControls } from '../components/active-diff-controls';
import { state } from '../core/state/app-state';
import { scheduleHistorySnapshot } from '../services/events/history-events';

/**
 * Refresh the plot, table and readouts from current state.
 * @brief Single refresh entry used by every input handler.
 * @brief Open accordions are re-measured last so content injected by the
 * @brief render pass never stays clipped under a stale inline max-height,
 * @brief then the settled setup is queued as an undo step.
 * @param refs Cached DOM handles.
 * @return void
 */
export const renderAll = (refs: ElementRefs): void => {
	applySetupLevel();
	renderGraph(refs);
	renderTable(refs);
	renderCruise(refs);
	renderCompareAccel();
	renderSensitivity();
	updateTireSize();
	updateFitment();
	updateTelemetry();
	updateGearLab();
	renderSessionList();
	updateRunningGearReadouts();
	syncSetupControls();
	syncCompGearStack(refs);
	renderHeader();
	renderPyrometer();
	renderSetupGuide(refs);
	syncDrawerDisplay();
	syncEngineCsvStatus(refs);
	renderDynamics();
	syncActiveDiffControls('rg', state.runningGear);
	syncActiveDiffControls('crg', state.compRunningGear);
	syncOpenAccordionHeights();
	scheduleHistorySnapshot();
};
