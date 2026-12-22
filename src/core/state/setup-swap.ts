/**
 * @file setup-swap.ts
 * @brief Swap the primary and comparison setups (paired fields only).
 */
import { comparisonEfficiency } from '../../config/drivetrain-eff';
import type { AppState } from '../models';

/** Primary field and its comparison mirror. */
const PAIRS = [
	['primaryTire', 'compTire'],
	['primaryFd', 'compFd'],
	['gears', 'compGears'],
	['primaryRedline', 'compRedline'],
	['vehicleMassKg', 'compMassKg'],
	['dragCd', 'compCd'],
	['frontalAreaM2', 'compFrontalAreaM2'],
	['enginePowerKw', 'compPowerKw'],
	['peakTorqueRpm', 'compPeakTorqueRpm'],
	['peakTorqueNm', 'compPeakTorqueNm'],
	['peakPowerRpm', 'compPeakPowerRpm'],
	['runningGear', 'compRunningGear'],
] as const satisfies ReadonlyArray<readonly [keyof AppState, keyof AppState]>;

/**
 * @brief Return a copy of the state with primary and comparison exchanged.
 * @brief The dyno curve has no comparison mirror, so it is dropped: keeping it
 * @brief would drive the incoming car with the outgoing car's engine.
 * @param source Current state (not mutated).
 * @return New state with every paired field swapped.
 */
export const swapSetups = (source: AppState): AppState => {
	const next = structuredClone(source);
	const out = next as unknown as Record<string, unknown>;
	const src = structuredClone(source) as unknown as Record<string, unknown>;
	for (const [a, b] of PAIRS) {
		out[a] = src[b];
		out[b] = src[a];
	}
	next.torqueCurvePoints = null;
	next.drivetrainEff = comparisonEfficiency(
		source.runningGear.drivetrainLayout, source.compRunningGear.drivetrainLayout, source.drivetrainEff);
	return next;
};
