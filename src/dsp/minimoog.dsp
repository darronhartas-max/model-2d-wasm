declare name "ModelD";
declare version "1.0.0";
declare author "Antigravity Synth";
declare description "2-Oscillator + Sub Analog Subtractive Monosynth with Moog Ladder Filter";

import("stdfaust.lib");

// ==========================================
// Voice & Performance Controls
// ==========================================
duophonic = checkbox("/v:Synth/v:Voice/duophonic");
note1     = nentry("/v:Synth/v:Voice/note1", 60, 0, 127, 0.01);
gate1     = nentry("/v:Synth/v:Voice/gate1", 0, 0, 1, 1);
note2     = nentry("/v:Synth/v:Voice/note2", 60, 0, 127, 0.01);
gate2     = nentry("/v:Synth/v:Voice/gate2", 0, 0, 1, 1);

glide     = hslider("/v:Synth/v:Voice/glide", 0.0, 0.0, 1.5, 0.001) : si.smoo;
legato    = checkbox("/v:Synth/v:Voice/legato");
pitchBend = hslider("/v:Synth/v:Voice/pitchBend", 0.0, -2.0, 2.0, 0.01) : si.smoo;
modWheel  = hslider("/v:Synth/v:Voice/modWheel", 0.0, 0.0, 1.0, 0.001) : si.smoo;
accent    = hslider("/v:Synth/v:Voice/accent", 0.0, 0.0, 1.0, 0.01) : si.smoo;
velocity  = hslider("/v:Synth/v:Voice/velocity", 1.0, 0.0, 1.0, 0.005) : si.smoo;

// ==========================================
// LFO Controls
// ==========================================
lfoWave      = nentry("/v:Synth/v:LFO/lfoWave", 0, 0, 2, 1);
lfoRate      = hslider("/v:Synth/v:LFO/lfoRate", 4.5, 0.1, 30.0, 0.01) : si.smoo;
lfoPitchAmt  = hslider("/v:Synth/v:LFO/lfoPitchAmt", 0.0, 0.0, 1.0, 0.001) : si.smoo;
lfoFilterAmt = hslider("/v:Synth/v:LFO/lfoFilterAmt", 0.0, 0.0, 1.0, 0.001) : si.smoo;
lfoKeyReset  = checkbox("/v:Synth/v:LFO/lfoKeyReset");

// ==========================================
// Oscillator 1 & 2 Controls
// ==========================================
osc1Wave  = nentry("/v:Synth/v:Osc1/osc1Wave", 0, 0, 4, 1);
osc1Range = nentry("/v:Synth/v:Osc1/osc1Range", 0, -2, 2, 1);
osc1Tune  = hslider("/v:Synth/v:Osc1/osc1Tune", 0.0, -7.0, 7.0, 0.01) : si.smoo;
osc1PW    = hslider("/v:Synth/v:Osc1/osc1PW", 0.5, 0.05, 0.95, 0.005) : si.smoo;

osc2Wave  = nentry("/v:Synth/v:Osc2/osc2Wave", 0, 0, 4, 1);
osc2Range = nentry("/v:Synth/v:Osc2/osc2Range", 0, -2, 2, 1);
osc2Tune  = hslider("/v:Synth/v:Osc2/osc2Tune", 0.08, -7.0, 7.0, 0.01) : si.smoo;
osc2PW    = hslider("/v:Synth/v:Osc2/osc2PW", 0.5, 0.05, 0.95, 0.005) : si.smoo;
oscSync   = checkbox("/v:Synth/v:Osc2/oscSync");

noiseType = nentry("/v:Synth/v:Osc/noiseType", 0, 0, 1, 1);

// ==========================================
// Mixer Controls
// ==========================================
osc1Level  = hslider("/v:Synth/v:Mixer/osc1Level", 0.85, 0.0, 1.0, 0.005) : si.smoo;
osc2Level  = hslider("/v:Synth/v:Mixer/osc2Level", 0.70, 0.0, 1.0, 0.005) : si.smoo;
subLevel   = hslider("/v:Synth/v:Mixer/subLevel", 0.35, 0.0, 1.0, 0.005) : si.smoo;
noiseLevel = hslider("/v:Synth/v:Mixer/noiseLevel", 0.0, 0.0, 1.0, 0.005) : si.smoo;

// ==========================================
// Ladder Filter Controls
// ==========================================
cutoff        = hslider("/v:Synth/v:Filter/cutoff", 1400.0, 20.0, 20000.0, 1.0) : si.smoo;
resonance     = hslider("/v:Synth/v:Filter/resonance", 0.25, 0.0, 1.0, 0.005) : si.smoo;
filterContour = hslider("/v:Synth/v:Filter/filterContour", 0.45, -1.0, 1.0, 0.005) : si.smoo;
keyTrack      = nentry("/v:Synth/v:Filter/keyTrack", 0.5, 0.0, 1.0, 0.5);
filterMode    = checkbox("/v:Synth/v:Filter/filterMode");
postDrive     = hslider("/v:Synth/v:Filter/postDrive", 0.0, 0.0, 1.0, 0.005) : si.smoo;
velFilterAmt  = hslider("/v:Synth/v:Filter/velFilterAmt", 0.35, 0.0, 1.0, 0.005) : si.smoo;

// ==========================================
// Envelope Controls
// ==========================================
filterA = hslider("/v:Synth/v:Env/filterA", 0.01, 0.001, 5.0, 0.001);
filterD = hslider("/v:Synth/v:Env/filterD", 0.35, 0.005, 5.0, 0.001);
filterS = hslider("/v:Synth/v:Env/filterS", 0.30, 0.0, 1.0, 0.005);
filterR = hslider("/v:Synth/v:Env/filterR", 0.25, 0.005, 5.0, 0.001);

ampA = hslider("/v:Synth/v:Env/ampA", 0.005, 0.001, 5.0, 0.001);
ampD = hslider("/v:Synth/v:Env/ampD", 0.30, 0.005, 5.0, 0.001);
ampS = hslider("/v:Synth/v:Env/ampS", 0.75, 0.0, 1.0, 0.005);
ampR = hslider("/v:Synth/v:Env/ampR", 0.20, 0.005, 5.0, 0.001);
velAmpAmt = hslider("/v:Synth/v:Env/velAmpAmt", 0.35, 0.0, 1.0, 0.005) : si.smoo;

// ==========================================
// Master Effects & Output
// ==========================================
delayTime     = hslider("/v:Synth/v:FX/delayTime", 0.34, 0.02, 1.2, 0.001) : si.smoo;
delayFeedback = hslider("/v:Synth/v:FX/delayFeedback", 0.32, 0.0, 0.90, 0.005) : si.smoo;
delayTone     = hslider("/v:Synth/v:FX/delayTone", 3200.0, 400.0, 12000.0, 10.0) : si.smoo;
delayMix      = hslider("/v:Synth/v:FX/delayMix", 0.15, 0.0, 1.0, 0.005) : si.smoo;

reverbDecay   = hslider("/v:Synth/v:FX/reverbDecay", 0.45, 0.1, 1.0, 0.005) : si.smoo;
reverbMix     = hslider("/v:Synth/v:FX/reverbMix", 0.18, 0.0, 1.0, 0.005) : si.smoo;
chorusOn      = checkbox("/v:Synth/v:FX/chorusOn");
ottAmount     = hslider("/v:Synth/v:FX/ottAmount", 0.0, 0.0, 1.0, 0.005) : si.smoo;

masterVol     = hslider("/v:Synth/v:Master/masterVol", 0.78, 0.0, 1.0, 0.005) : si.smoo;

// ==========================================
// DSP Implementation
// ==========================================

// LFO: Triangle (0), Square (1), Sample & Hold (2) with optional Note-On Key Reset
voiceGate = select2(duophonic > 0.5, gate1, max(gate1, gate2));
lfoReset = ((voiceGate > 0.5) : ba.impulsify) * (lfoKeyReset > 0.5);
lfoStep(p) = ma.frac(p * (1.0 - lfoReset) + (lfoRate / ma.SR));
lfoPhase = lfoStep ~ _;
lfoTri = select2(lfoPhase < 0.5, 3.0 - 4.0 * lfoPhase, -1.0 + 4.0 * lfoPhase);
lfoSq  = select2(lfoPhase < 0.5, -1.0, 1.0);
lfoSH  = no.noise : ba.latch((lfoPhase < lfoPhase') | (lfoReset > 0.5));
lfoSig = select3(int(lfoWave), lfoTri, lfoSq, lfoSH);

// Analog pitch drift (subtle uncorrelated micro-drift for each oscillator)
drift1 = (os.osc(0.17) * 0.6 + os.osc(0.41) * 0.4) * 0.03;
drift2 = (os.osc(0.23) * 0.6 + os.osc(0.37) * 0.4) * 0.035;

// Portamento / Glide with Legato mode (4ms floor avoids pitch-step clicks during release tails)
effGlide1 = select2(legato > 0.5, max(0.004, glide), select2((gate1 > 0.5) & (gate1' > 0.5), 0.004, max(0.004, glide)));
smoothNote1 = note1 : si.smooth(ba.tau2pole(effGlide1));

targetNote2 = select2(duophonic > 0.5, note1, note2);
effGlide2 = select2(legato > 0.5, max(0.004, glide), select2((gate2 > 0.5) & (gate2' > 0.5), 0.004, max(0.004, glide)));
smoothNote2 = select2(duophonic > 0.5, smoothNote1, targetNote2 : si.smooth(ba.tau2pole(effGlide2)));

// Pitch modulation (LFO + Mod Wheel)
vibratoSemitones = lfoSig * ((lfoPitchAmt * 1.5) + (modWheel * 0.6));

// Compute Oscillator Frequencies
midi1 = smoothNote1 + (osc1Range * 12.0) + osc1Tune + pitchBend + vibratoSemitones + drift1;
midi2 = smoothNote2 + (osc2Range * 12.0) + osc2Tune + pitchBend + vibratoSemitones + drift2;

freq1 = max(8.0, min(18000.0, ba.midikey2hz(midi1)));
freq2 = max(8.0, min(18000.0, ba.midikey2hz(midi2)));
subFreq = max(4.0, freq1 * 0.5);

// Band-limited Oscillator Generator
// 0: PolyBLEP Saw, 1: Band-limited Pulse (PWM), 2: PolyBLEP Triangle, 3: Sine, 4: Overdriven Dirty Lead
oscBank(f, pw, wave) = select5(int(wave), sawSig, pulseSig, triSig, sineSig, dirtSig)
with {
    sawSig   = os.polyblep_saw(f);
    // Band-limited PWM via phase-shifted saw difference (DC-corrected)
    pulseSig = os.pulsetrain(f, pw);
    triSig   = os.polyblep_triangle(f);
    sineSig  = os.osc(f);
    // Asymmetric tanh-saturated saw + sub-octave grit for dirty analog lead
    dirtSig  = (ma.tanh((sawSig * 3.8 + os.polyblep_square(max(8.0, f * 0.5)) * 0.45) + 0.32) - ma.tanh(0.32)) * 0.85;
};

select5(i, a, b, c, d, e) = select2(i >= 4, select2(i >= 2, select2(i >= 1, a, b), select2(i >= 3, c, d)), e);

// Hard-synced Osc 2 phasor (resets to 0 whenever Osc 1 phasor wraps)
p1Master = os.phasor(1.0, freq1);
syncReset1 = p1Master < p1Master';

syncedOsc2(f, pw, wave, rst) = select5(int(wave), sSaw, sPulse, sTri, sSine, sDirt)
with {
    dt = f / ma.SR;
    p2 = (loop ~ _) with {
        loop(prev) = select2(rst > 0.5, ma.frac(prev + dt), 0.0);
    };
    sSaw   = p2 * 2.0 - 1.0;
    sPulse = select2(p2 < pw, -1.0, 1.0);
    sTri   = 1.0 - 4.0 * abs(p2 - 0.5);
    sSine  = sin(2.0 * ma.PI * p2);
    sDirt  = (ma.tanh((sSaw * 3.8) + 0.32) - ma.tanh(0.32)) * 0.85;
};

o1 = oscBank(freq1, osc1PW, osc1Wave);
o2Free = oscBank(freq2, osc2PW, osc2Wave);
o2Sync = syncedOsc2(freq2, osc2PW, osc2Wave, syncReset1);
o2 = select2(oscSync > 0.5, o2Free, o2Sync);
subOsc = os.polyblep_square(subFreq);
noiseOsc = select2(int(noiseType), no.noise * 0.5, no.pink_noise * 0.9);

// Mixer with warm analog soft-clipping overdrive into Ladder Filter
rawMix = (o1 * osc1Level) + (o2 * osc2Level) + (subOsc * subLevel) + (noiseOsc * noiseLevel);
drivenMix = ma.tanh(rawMix * 1.25) * 0.85;

// Dual Envelopes (voiceGate defined in LFO section above)
filterEnv = en.adsr(filterA, filterD, filterS, filterR, voiceGate);
ampEnv    = en.adsr(ampA, ampD, ampS, ampR, voiceGate);

// Filter Cutoff Modulation (Envelope Contour + MIDI Velocity + 303 Accent + Key Tracking + LFO + ModWheel)
velFilterScale = (1.0 - velFilterAmt) + velFilterAmt * velocity;
ktOctaves = ((smoothNote1 - 60.0) / 12.0) * keyTrack;
envOctaves = filterEnv * (filterContour * 5.5 * velFilterScale + accent * 2.4);
lfoFilterOctaves = lfoSig * (lfoFilterAmt * 3.0 + modWheel * 1.2);
modCutoff = cutoff * pow(2.0, ktOctaves + envOctaves + lfoFilterOctaves);
clampedCutoff = max(20.0, min(19500.0, modCutoff));

// Switchable 24dB/oct Moog Ladder (0) vs 18dB-style 303 Diode Ladder (1)
normCutoff = max(0.0, min(1.0, log10(clampedCutoff / 20.0) / 3.0));
effRes = min(1.0, resonance + accent * 0.14);
qMoog = 0.707 + (effRes * 24.0);
qDiode = 0.707 + (effRes * 18.5);
moogFiltered  = drivenMix : ve.moogLadder(normCutoff, qMoog);
diodeFiltered = drivenMix : ve.diodeLadder(normCutoff, qDiode);
filtered = select2(filterMode > 0.5, moogFiltered, diodeFiltered);

// Post-Filter Fuzz/Drive (Saturn-style clean-sub crossover @ 110 Hz):
// Keeps sub-bass (<110Hz) clean and tight while driving warm tanh -> DS-1 diode grit on mids/highs
fuzzLowClean = filtered : fi.lowpass(2, 110.0) : fi.lowpass(2, 110.0);
fuzzHighBand = filtered : fi.highpass(2, 110.0) : fi.highpass(2, 110.0);
fuzzPre = fuzzHighBand * (1.0 + accent * 0.45);
driveGain = 1.0 + postDrive * 26.0;
softClip = (ma.tanh(fuzzPre * driveGain + 0.30 * postDrive) - ma.tanh(0.30 * postDrive)) * 0.78;
hardClip = max(-0.78, min(0.78, fuzzPre * (1.5 + postDrive * 18.0))) * 0.92;
ds1Blend = max(0.0, min(1.0, (postDrive - 0.35) / 0.65));
fuzzWet = softClip * (1.0 - ds1Blend * 0.65) + hardClip * (ds1Blend * 0.65);
fuzzHighOut = fuzzHighBand * (1.0 - postDrive) + fuzzWet * postDrive;
postFilterSig = fuzzLowClean + fuzzHighOut;

// VCA with MIDI Velocity sensitivity & 303 Accent punch
velAmpScale = (1.0 - velAmpAmt) + velAmpAmt * velocity;
vcaOut = postFilterSig * ampEnv * velAmpScale * (1.0 + accent * 0.45);

// Stereo Analog BBD Chorus (Juno-style opposite-phase LFO delay lines)
chorusMixSmooth = chorusOn : si.smoo;
stereoChorus(sig) = (outL, outR)
with {
    lfo = os.osc(0.55);
    dL = (0.0075 + lfo * 0.0026) * ma.SR;
    dR = (0.0075 - lfo * 0.0026) * ma.SR;
    wetL = sig : de.fdelay(2048, dL) : fi.lowpass(1, 7500.0);
    wetR = sig : de.fdelay(2048, dR) : fi.lowpass(1, 7500.0);
    cL = sig * 0.72 + wetL * 0.55;
    cR = sig * 0.72 + wetR * 0.55;
    outL = sig * (1.0 - chorusMixSmooth) + cL * chorusMixSmooth;
    outR = sig * (1.0 - chorusMixSmooth) + cR * chorusMixSmooth;
};

// 3-Band Linkwitz-Riley OTT Multiband Compressor (Upward + Downward per band)
ottBandGain(att, rel, downThresh, upThresh, makeupDb, l, r) = ba.db2linear(totalDb)
with {
    peak = max(abs(l), abs(r));
    env = peak : an.amp_follower_ar(att, rel);
    envDb = ba.linear2db(max(0.00001, env));
    downDb = min(0.0, (downThresh - envDb) * 0.75);
    upGate = max(0.0, min(1.0, (envDb + 65.0) / 10.0));
    upDb = max(0.0, min(14.0, (upThresh - envDb) * 0.66)) * upGate;
    totalDb = downDb + upDb + makeupDb;
};

ottStage(l, r) = (outL, outR)
with {
    // Split L and R into phase-coherent Low (<160Hz), Mid (160-2500Hz), High (>2500Hz)
    lowL  = l : fi.lowpass(2, 160.0) : fi.lowpass(2, 160.0);
    mhL   = l : fi.highpass(2, 160.0) : fi.highpass(2, 160.0);
    midL  = mhL : fi.lowpass(2, 2500.0) : fi.lowpass(2, 2500.0);
    highL = mhL : fi.highpass(2, 2500.0) : fi.highpass(2, 2500.0);

    lowR  = r : fi.lowpass(2, 160.0) : fi.lowpass(2, 160.0);
    mhR   = r : fi.highpass(2, 160.0) : fi.highpass(2, 160.0);
    midR  = mhR : fi.lowpass(2, 2500.0) : fi.lowpass(2, 2500.0);
    highR = mhR : fi.highpass(2, 2500.0) : fi.highpass(2, 2500.0);

    gLow  = ottBandGain(0.006, 0.11, -18.0, -38.0, 1.5, lowL, lowR);
    gMid  = ottBandGain(0.003, 0.08, -20.0, -40.0, 2.0, midL, midR);
    gHigh = ottBandGain(0.0015, 0.06, -22.0, -42.0, 3.0, highL, highR);

    wetL = (lowL * gLow + midL * gMid + highL * gHigh) * 0.72 : ma.tanh;
    wetR = (lowR * gLow + midR * gMid + highR * gHigh) * 0.72 : ma.tanh;

    outL = l * (1.0 - ottAmount) + wetL * ottAmount;
    outR = r * (1.0 - ottAmount) + wetR * ottAmount;
};

// Stereo Analog Tape Delay
tapeDelay(l, r) = (leftOut, rightOut)
with {
    dTimeL = delayTime;
    dTimeR = min(1.2, delayTime * 1.03); // subtle stereo tape spread
    lpCoeff = delayTone;
    loopL = (+ : de.fdelay(65536, dTimeL * ma.SR) : fi.lowpass(1, lpCoeff) : ma.tanh) ~ (*(delayFeedback));
    loopR = (+ : de.fdelay(65536, dTimeR * ma.SR) : fi.lowpass(1, lpCoeff) : ma.tanh) ~ (*(delayFeedback));
    wetL = l : loopL;
    wetR = r : loopR;
    leftOut  = l * (1.0 - delayMix * 0.5) + wetL * delayMix;
    rightOut = r * (1.0 - delayMix * 0.5) + wetR * delayMix;
};

// Lush Modulated FDN Reverb (Valhalla-style pre-delay + modulated stereo tail, high-passed @ 140Hz)
reverbStage(l, r) = (outL, outR)
with {
    t60 = 0.6 + reverbDecay * 7.4;
    // Subtle input diffusion & chorus modulation feeding the 8x8 FDN
    inModL = (0.0045 + os.osc(0.37) * 0.0016) * ma.SR;
    inModR = (0.0045 + os.osc(0.51) * 0.0016) * ma.SR;
    diffL = (l * 0.8 + r * 0.2) : de.fdelay(1024, inModL) : fi.highpass(1, 140.0);
    diffR = (r * 0.8 + l * 0.2) : de.fdelay(1024, inModR) : fi.highpass(1, 140.0);
    fdnWet = (diffL, diffR) : re.zita_rev1_stereo(0.045, 220.0, 5200.0, t60, t60 * 0.78, ma.SR);
    // Gentle quadrature tail modulation for lush ambient/warehouse movement
    tailModL = (0.0030 + os.osc(0.29) * 0.0011) * ma.SR;
    tailModR = (0.0030 - os.osc(0.41) * 0.0011) * ma.SR;
    wetL = (fdnWet : _, !) : de.fdelay(1024, tailModL);
    wetR = (fdnWet : !, _) : de.fdelay(1024, tailModR);
    outL = l * (1.0 - reverbMix * 0.35) + wetL * reverbMix;
    outR = r * (1.0 - reverbMix * 0.35) + wetR * reverbMix;
};

// Master Output + 1176-style Peak Limiter + Calibrated Headroom
masterStage(l, r) = (
    (((l * 1.2) : co.limiter_1176_R4_mono) * (masterVol * 2.1) : ma.tanh : max(-0.92) : min(0.92)),
    (((r * 1.2) : co.limiter_1176_R4_mono) * (masterVol * 2.1) : ma.tanh : max(-0.92) : min(0.92))
);

process = vcaOut : stereoChorus : ottStage : tapeDelay : reverbStage : masterStage;
