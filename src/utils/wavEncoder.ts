/**
 * Encodes stereo Float32Array PCM sample chunks into a standard 16-bit RIFF WAVE Blob.
 */
export function encodeWav16BitStereo(
  leftChunks: Float32Array[],
  rightChunks: Float32Array[],
  sampleRate: number,
  maxSamples?: number
): Blob {
  let totalSamples = leftChunks.reduce((acc, c) => acc + c.length, 0);
  if (maxSamples !== undefined && maxSamples > 0) {
    totalSamples = Math.min(totalSamples, maxSamples);
  }

  const numChannels = 2;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataByteLength = totalSamples * blockAlign;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16-bit
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  let written = 0;
  for (let c = 0; c < leftChunks.length && written < totalSamples; c++) {
    const L = leftChunks[c];
    const R = rightChunks[c];
    for (let i = 0; i < L.length && written < totalSamples; i++) {
      const sL = Math.max(-1, Math.min(1, L[i]));
      const sR = Math.max(-1, Math.min(1, R[i]));
      view.setInt16(offset, sL < 0 ? sL * 0x8000 : sL * 0x7fff, true);
      view.setInt16(offset + 2, sR < 0 ? sR * 0x8000 : sR * 0x7fff, true);
      offset += 4;
      written++;
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}
