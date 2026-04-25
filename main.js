const deviceSelect = document.querySelector("#deviceSelect");
const startButton = document.querySelector("#startButton");
const stopButton = document.querySelector("#stopButton");
const statusEl = document.querySelector("#status");
const drive = document.querySelector("#drive");
const tone = document.querySelector("#tone");
const level = document.querySelector("#level");

let audioContext;
let mediaStream;
let sourceNode;
let ampNode;
let toneNode;
let outputNode;

async function populateInputs() {
  const devices = await navigator.mediaDevices.enumerateDevices();
  const inputs = devices.filter((device) => device.kind === "audioinput");

  deviceSelect.innerHTML = '<option value="">Default input</option>';
  for (const input of inputs) {
    const option = document.createElement("option");
    option.value = input.deviceId;
    option.textContent = input.label || `Audio input ${deviceSelect.length}`;
    deviceSelect.append(option);
  }
}

async function startAmp() {
  stopAmp();

  audioContext = new AudioContext({ latencyHint: "interactive" });
  await audioContext.audioWorklet.addModule("./amp-worklet.js");

  mediaStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      deviceId: deviceSelect.value ? { exact: deviceSelect.value } : undefined,
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      channelCount: 1,
    },
  });

  sourceNode = audioContext.createMediaStreamSource(mediaStream);
  ampNode = new AudioWorkletNode(audioContext, "basic-amp");
  toneNode = new BiquadFilterNode(audioContext, {
    type: "lowpass",
    frequency: Number(tone.value),
  });
  outputNode = new GainNode(audioContext, { gain: Number(level.value) });

  ampNode.parameters.get("drive").value = Number(drive.value);

  sourceNode
    .connect(ampNode)
    .connect(toneNode)
    .connect(outputNode)
    .connect(audioContext.destination);

  await populateInputs();
  startButton.disabled = true;
  stopButton.disabled = false;
  statusEl.textContent = "Running";
}

function stopAmp() {
  mediaStream?.getTracks().forEach((track) => track.stop());
  sourceNode?.disconnect();
  ampNode?.disconnect();
  toneNode?.disconnect();
  outputNode?.disconnect();
  audioContext?.close();

  mediaStream = null;
  audioContext = null;
  startButton.disabled = false;
  stopButton.disabled = true;
  statusEl.textContent = "Stopped";
}

drive.addEventListener("input", () => {
  ampNode?.parameters.get("drive").setValueAtTime(Number(drive.value), audioContext.currentTime);
});

tone.addEventListener("input", () => {
  toneNode?.frequency.setValueAtTime(Number(tone.value), audioContext.currentTime);
});

level.addEventListener("input", () => {
  outputNode?.gain.setValueAtTime(Number(level.value), audioContext.currentTime);
});

startButton.addEventListener("click", async () => {
  try {
    await startAmp();
  } catch (error) {
    stopAmp();
    statusEl.textContent = error.message;
  }
});

stopButton.addEventListener("click", stopAmp);
populateInputs();
