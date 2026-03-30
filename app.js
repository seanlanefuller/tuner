const startBtn = document.getElementById("startBtn");
const waveCanvas = document.getElementById("waveform");
const specCanvas = document.getElementById("spectrum");
const wCtx = waveCanvas.getContext("2d");
const sCtx = specCanvas.getContext("2d");

const noteEl = document.getElementById("note");
const octaveEl = document.getElementById("octave");
const freqEl = document.getElementById("freq");
const centsEl = document.getElementById("cents");

let audioCtx, analyser, buffer, freqData;

const tunerCanvas = document.getElementById("tuner");
const tCtx = tunerCanvas.getContext("2d");

let needleAngle = 0; // smoothed animation

const mid = waveCanvas.height / 2;
const scale = waveCanvas.height / 2;

// For smoothing and stability
let smoothedFreq = 0;
const alpha = 0.2;      // smoothing factor (0 < alpha < 1)
let pitchBuffer = [];    // buffer for median filtering
const bufferSize = 5;    // number of frames for median

// Previous note for hysteresis
let lastNoteIndex = null;
let noteStableCount = 0;
const stabilityThreshold = 3; // frames needed to change note

startBtn.onclick = async () => {
    audioCtx = new AudioContext();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = audioCtx.createMediaStreamSource(stream);

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;

    buffer = new Float32Array(analyser.fftSize);
    freqData = new Uint8Array(analyser.frequencyBinCount);

    source.connect(analyser);
    draw();
};

function draw() {
    requestAnimationFrame(draw);

    analyser.getFloatTimeDomainData(buffer);
    analyser.getByteFrequencyData(freqData);

    drawWaveform();
    drawSpectrum();
    detectPitch();
}

function drawWaveform() {
    wCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);
    wCtx.strokeStyle = "#4fd1c5";
    wCtx.beginPath();

    buffer.forEach((v, i) => {
        const x = (i / buffer.length) * waveCanvas.width;
        const y = (0.5 + v / 2) * waveCanvas.height;
        i === 0 ? wCtx.moveTo(x, y) : wCtx.lineTo(x, y);
    });

    wCtx.stroke();
}

function drawSpectrum() {
    sCtx.clearRect(0, 0, specCanvas.width, specCanvas.height);

    const barWidth = specCanvas.width / freqData.length;

    freqData.forEach((v, i) => {
        const h = (v / 255) * specCanvas.height;
        sCtx.fillStyle = "#4fd1c5";
        sCtx.fillRect(i * barWidth, specCanvas.height - h, barWidth, h);
    });
}

function drawTuner(cents) {
    const ctx = tCtx;
    const w = tunerCanvas.width;
    const h = tunerCanvas.height;

    const cx = w / 2;
    const cy = h / 2;
    const radius = w * 0.38;

    ctx.clearRect(0, 0, w, h);

    // Clamp cents to ±50
    const clamped = Math.max(-50, Math.min(50, cents));
    const targetAngle = (clamped / 50) * (Math.PI / 2);

    // Smooth needle
    needleAngle += (targetAngle - needleAngle) * 0.18;

    // Background arc
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI * 0.75, Math.PI * 0.25);
    ctx.stroke();

    // Scale marks
    ctx.lineWidth = 4;
    for (let i = -50; i <= 50; i += 10) {
        const angle = (i / 50) * (Math.PI / 2);
        const inner = radius - 14;
        const outer = radius;

        const x1 = cx + Math.sin(angle) * inner;
        const y1 = cy - Math.cos(angle) * inner;
        const x2 = cx + Math.sin(angle) * outer;
        const y2 = cy - Math.cos(angle) * outer;

        ctx.strokeStyle = Math.abs(i) <= 5 ? "#4fd1c5" : "#555";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

    // Needle color
    let needleColor = "#ef4444";
    if (Math.abs(cents) < 5) needleColor = "#4fd1c5";
    else if (Math.abs(cents) < 15) needleColor = "#facc15";

    // Needle
    ctx.strokeStyle = needleColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(
        cx + Math.sin(needleAngle) * radius,
        cy - Math.cos(needleAngle) * radius
    );
    ctx.stroke();

    // Center hub
    ctx.fillStyle = "#999";
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
}

function detectPitch() {
    const freq = autoCorrelate(buffer, audioCtx.sampleRate);
    if (!freq) return;

    // RMS threshold: ignore low volume
    let rms = 0;
    for (let i = 0; i < buffer.length; i++) rms += buffer[i] ** 2;
    rms = Math.sqrt(rms / buffer.length);
    if (rms < 0.02) return;

    // Exponential smoothing
    smoothedFreq += alpha * (freq - smoothedFreq);

    // Median filtering
    pitchBuffer.push(smoothedFreq);
    if (pitchBuffer.length > bufferSize) pitchBuffer.shift();
    const sorted = [...pitchBuffer].sort((a, b) => a - b);
    const filteredFreq = sorted[Math.floor(sorted.length / 2)];

    // Convert to MIDI note & cents
    const midi = 69 + 12 * Math.log2(filteredFreq / 440);
    const noteIndex = Math.round(midi);
    const cents = (midi - noteIndex) * 100;

    // Hysteresis: only update if note changes by more than ±15 cents
    const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

    if (
        lastNoteIndex === null ||
        Math.abs(noteIndex - lastNoteIndex) > 0 || // different note
        Math.abs(cents) > 15 // significant deviation
    ) {
        lastNoteIndex = noteIndex;
        noteEl.textContent = notes[(noteIndex + 1200) % 12];
        octaveEl.textContent = Math.floor(noteIndex / 12 - 1);
    }

    // Always update freq and cents
    freqEl.textContent = filteredFreq.toFixed(2);
    centsEl.textContent = Math.round(cents);

    // Update needle
    drawTuner(cents);
}

function autoCorrelate(buf, sampleRate) {
    let rms = 0;
    for (let i = 0; i < buf.length; i++) rms += buf[i] ** 2;
    rms = Math.sqrt(rms / buf.length);
    if (rms < 0.01) return null;

    let bestOffset = -1;
    let bestCorr = 0;

    for (let offset = 8; offset < 1000; offset++) {
        let corr = 0;
        for (let i = 0; i < buf.length - offset; i++) {
            corr += buf[i] * buf[i + offset];
        }
        if (corr > bestCorr) {
            bestCorr = corr;
            bestOffset = offset;
        }
    }

    return sampleRate / bestOffset;
}

function resizeSquareCanvas(canvas, ctx, size = 240) {
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeSquareCanvas(waveCanvas, wCtx);
resizeSquareCanvas(specCanvas, sCtx);
resizeSquareCanvas(tunerCanvas, tCtx);
