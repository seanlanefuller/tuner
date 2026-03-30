# write_readme.py
# Generates README.md for Live Audio Tuner & Visualizer

readme_content = """# Live Audio Tuner & Visualizer

## Overview

**Live Audio Tuner & Visualizer** is a professional-grade, web-based application that:

- Captures audio from your microphone in real time
- Displays a **waveform** and **frequency spectrum**
- Detects the **closest musical note and octave**
- Shows how **sharp or flat** the note is in cents
- Includes a **needle-style analog tuner meter**
- Uses a **dark, professional interface**

The application runs entirely in the browser using the **Web Audio API** — no backend or external libraries are required.

---

## Features

| Feature | Description |
|---------|------------|
| **Waveform Display** | Real-time time-domain waveform of incoming audio |
| **Frequency Spectrum** | FFT-based frequency histogram showing the energy at each frequency |
| **Pitch Detection** | Autocorrelation-based pitch detection with smoothing and median filtering |
| **Note & Octave Display** | Shows the closest musical note and octave |
| **Cents Deviation** | Displays how many cents sharp or flat the detected pitch is from the exact note |
| **Analog Needle Meter** | Square, professional-style needle tuner for visualizing pitch deviations |
| **Dark Professional UI** | High-contrast, studio-style color theme |

---

## Design

### Audio Pipeline

Audio is captured from the microphone, analyzed in real time for waveform and frequency spectrum, then pitch detection determines the closest note and cents deviation. The needle meter visualizes how sharp or flat the note is.

### Pitch Detection Algorithm

1. **RMS Thresholding**: Ignores quiet audio to prevent false readings
2. **Exponential Smoothing**: Smooths frame-to-frame frequency variations
3. **Median Filtering**: Reduces spikes and ensures stability
4. **Hysteresis / Snap**: Prevents the note display from jumping rapidly between adjacent notes

### User Interface

- **Three Square Canvases**:
  - **Waveform**
  - **Frequency Spectrum**
  - **Needle-style Tuner**
- **Side-by-side Layout** for desktop, stacking vertically on mobile
- **Pitch Readout Panel** below the canvases shows:
  - Musical note
  - Octave
  - Detected frequency
  - Cents deviation
- **Dark Mode Design** for professional, studio-like appearance

---

## Installation & Usage

1. Clone or download the repository.
2. Open `index.html` in a modern browser (Chrome, Edge, Firefox).
3. Click **“Start Microphone”** to grant microphone access.
4. Play a note or sing — the waveform, spectrum, and tuner will update in real time.

---

## File Structure

audio-visualizer/
├── index.html # Main HTML file
├── style.css # Styles for dark mode and layout
└── app.js # JavaScript: audio processing, visualization, pitch detection

---

## Technologies Used

- **HTML5** – Canvas and semantic structure
- **CSS3** – Dark mode styling, responsive layout, square visualizers
- **JavaScript** – Web Audio API, real-time audio analysis, pitch detection

---

## Notes & Tips

- Ensure your microphone is enabled and the browser has permission to access it.
- Quiet environments improve pitch detection accuracy.
- The tuner meter is responsive and smooth due to **smoothing + median filtering**.
- All processing happens in-browser — no data is sent to servers.

---

## Optional Enhancements

- Chromatic vs instrument-specific tuning modes
- Note labels on the frequency spectrum
- Needle “in-tune” indicator glow
- Recording or playback functionality
- Mobile-responsive redesign for small screens

---

## License

This project is **MIT Licensed** — feel free to use, modify, or adapt it for personal or educational purposes.

