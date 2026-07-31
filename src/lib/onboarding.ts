let _doneCb: (() => void) | null = null;
let _resetCb: (() => void) | null = null;

export function registerOnboardingDoneCallback(cb: () => void) {
  _doneCb = cb;
}

export function registerOnboardingResetCallback(cb: () => void) {
  _resetCb = cb;
}

export function markOnboardingDone() {
  _doneCb?.();
}

export function resetOnboardingDone() {
  _resetCb?.();
}
