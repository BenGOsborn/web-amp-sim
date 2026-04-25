class BasicAmpProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      {
        name: "drive",
        defaultValue: 8,
        minValue: 1,
        maxValue: 30,
        automationRate: "a-rate",
      },
    ];
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];

    if (!input.length) {
      return true;
    }

    const inputChannel = input[0];
    const outputChannel = output[0];
    const driveValues = parameters.drive;

    for (let i = 0; i < outputChannel.length; i += 1) {
      const drive = driveValues.length > 1 ? driveValues[i] : driveValues[0];

      const boosted = inputChannel[i] * drive;

      // Soft clipping: cheap approximation of preamp saturation.
      outputChannel[i] = Math.tanh(boosted);
    }

    return true;
  }
}

registerProcessor("basic-amp", BasicAmpProcessor);
