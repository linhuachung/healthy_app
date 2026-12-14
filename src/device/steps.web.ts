export const hasSteps = false;
export async function weekOfSteps(): Promise<{ at: number; steps: number }[]> {
  throw new Error('steps_unavailable');
}
