function getBrightness(r, g, b) {
  return (r + g + b) / (255 * 3);
}

function getSaturation(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  return max === 0 ? 0 : delta / max;
}

function getDistance(r1, g1, b1, r2, g2, b2) {
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

function estimateBackgroundColor(imageData, width, height) {
  const samples = [];
  const sample = (x, y) => {
    const index = (y * width + x) * 4;
    const r = imageData.data[index];
    const g = imageData.data[index + 1];
    const b = imageData.data[index + 2];
    const brightness = getBrightness(r, g, b);
    if (brightness > 0.72) {
      samples.push({ r, g, b });
    }
  };

  for (let x = 0; x < width; x += Math.max(1, Math.floor(width / 24))) {
    sample(x, 0);
    sample(x, height - 1);
  }
  for (let y = 0; y < height; y += Math.max(1, Math.floor(height / 24))) {
    sample(0, y);
    sample(width - 1, y);
  }

  if (samples.length === 0) {
    return { r: 255, g: 255, b: 255 };
  }

  const total = samples.reduce(
    (acc, color) => ({ r: acc.r + color.r, g: acc.g + color.g, b: acc.b + color.b }),
    { r: 0, g: 0, b: 0 }
  );

  return {
    r: Math.round(total.r / samples.length),
    g: Math.round(total.g / samples.length),
    b: Math.round(total.b / samples.length),
  };
}

function isLikelyBackgroundPixel(r, g, b, backgroundColor) {
  const brightness = getBrightness(r, g, b);
  const saturation = getSaturation(r, g, b);
  const distance = getDistance(r, g, b, backgroundColor.r, backgroundColor.g, backgroundColor.b);

  const brightAndLowSat = brightness > 0.74 && saturation < 0.22 && distance < 42;
  const veryBright = brightness > 0.9 && saturation < 0.15 && distance < 78;
  const softEdge = brightness > 0.66 && saturation < 0.16 && distance < 32;

  return brightAndLowSat || veryBright || softEdge;
}

function blurMask(mask, width, height) {
  const result = new Uint8ClampedArray(mask.length);
  const kernel = [1, 2, 1, 2, 4, 2, 1, 2, 1];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x;
      let sum = 0;
      let count = 0;
      for (let ky = -1; ky <= 1; ky += 1) {
        for (let kx = -1; kx <= 1; kx += 1) {
          const nx = x + kx;
          const ny = y + ky;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const neighbor = ny * width + nx;
          sum += mask[neighbor] * kernel[(ky + 1) * 3 + (kx + 1)];
          count += kernel[(ky + 1) * 3 + (kx + 1)];
        }
      }
      result[index] = sum / count > 128 ? 255 : 0;
    }
  }
  return result;
}

export async function removeBackgroundClientSide(file) {
  const objectUrl = URL.createObjectURL(file);
  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = objectUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  const context = canvas.getContext("2d");
  if (!context) {
    URL.revokeObjectURL(objectUrl);
    throw new Error("Canvas is unavailable in this browser.");
  }

  context.drawImage(image, 0, 0);
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const backgroundColor = estimateBackgroundColor(imageData, canvas.width, canvas.height);

  const mask = new Uint8ClampedArray(canvas.width * canvas.height);
  for (let i = 0; i < imageData.data.length; i += 4) {
    const index = i / 4;
    const r = imageData.data[i];
    const g = imageData.data[i + 1];
    const b = imageData.data[i + 2];
    const alpha = imageData.data[i + 3];
    if (alpha === 0) continue;
    mask[index] = isLikelyBackgroundPixel(r, g, b, backgroundColor) ? 255 : 0;
  }

  const smoothedMask = blurMask(mask, canvas.width, canvas.height);

  for (let i = 0; i < imageData.data.length; i += 4) {
    const index = i / 4;
    const alpha = imageData.data[i + 3];
    if (alpha === 0) continue;
    if (smoothedMask[index] === 255) {
      imageData.data[i + 3] = 0;
    }
  }

  context.putImageData(imageData, 0, 0);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) {
        resolve(result);
      } else {
        reject(new Error("Unable to create a transparent PNG."));
      }
    }, "image/png");
  });

  URL.revokeObjectURL(objectUrl);
  return blob;
}

export async function processBackgroundRemoval(file, apiUrl) {
  const form = new FormData();
  form.append("file", file, file.name);

  try {
    const response = await fetch(`${apiUrl}/remove-background`, {
      method: "POST",
      body: form,
    });

    if (!response.ok) {
      throw new Error(`Service responded ${response.status}`);
    }

    return await response.blob();
  } catch {
    return removeBackgroundClientSide(file);
  }
}
