import { DEFAULT_SYNTH_PARAMS, SynthParamKey, SynthParams } from '../types/synth';

const PARAM_KEYS = Object.keys(DEFAULT_SYNTH_PARAMS) as SynthParamKey[];

export function serializeParamsToQuery(params: SynthParams): string {
  const compact = PARAM_KEYS.map((k) => Number(params[k].toFixed(4)));
  const json = JSON.stringify(compact);
  const encoded = btoa(json);
  return encoded;
}

export function deserializeParamsFromQuery(encoded: string): SynthParams | null {
  try {
    const json = atob(encoded);
    const arr = JSON.parse(json) as unknown;
    if (!Array.isArray(arr) || arr.length < 40) {
      return null;
    }
    const result = { ...DEFAULT_SYNTH_PARAMS };
    PARAM_KEYS.forEach((key, idx) => {
      if (idx >= arr.length) return;
      const val = Number(arr[idx]);
      if (Number.isFinite(val)) {
        result[key] = val;
      }
    });
    return result;
  } catch {
    return null;
  }
}

export function getPatchFromUrl(): SynthParams | null {
  const url = new URL(window.location.href);
  const patchParam = url.searchParams.get('patch');
  if (patchParam) {
    return deserializeParamsFromQuery(patchParam);
  }
  if (url.hash.startsWith('#patch=')) {
    return deserializeParamsFromQuery(url.hash.slice('#patch='.length));
  }
  return null;
}

export function buildShareUrl(params: SynthParams): string {
  const url = new URL(window.location.href);
  url.searchParams.set('patch', serializeParamsToQuery(params));
  url.hash = '';
  return url.toString();
}

export function syncUrlWithParams(params: SynthParams) {
  const url = new URL(window.location.href);
  url.searchParams.set('patch', serializeParamsToQuery(params));
  window.history.replaceState(null, '', url.toString());
}

export function areParamsEqual(a: SynthParams, b: SynthParams, epsilon = 0.002): boolean {
  return PARAM_KEYS.every((key) => Math.abs(a[key] - b[key]) <= epsilon);
}
