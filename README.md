# Basic Web Amp Sim

A minimal browser amp sim using plain HTML, JavaScript, and the Web Audio API.

The browser cannot access a Scarlett driver directly like a native DAW can. It asks the operating system for an audio input through `getUserMedia`, then processes that stream with an `AudioWorklet`.

## Run

Serve the folder over localhost:

```sh
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

Select your Scarlett input, click **Start amp**, and keep your speaker/headphone level low at first.

## Signal Chain

```text
Scarlett input -> MediaStreamSource -> AudioWorklet distortion -> low-pass tone filter -> output gain -> speakers
```

