function getBrightness(r, g, b) {
  return (r + g + b) / (255 * 3);
}

function getSaturation(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  return max === 0 ? 0 : delta / max;
}

function estimateBackgroundColor(imageData, width, height) {
  const sample = [];
  const pushPixel = (x, y) => {
    const index = (y * width + x) * 4;
    const r = imageData.data[index];
    const g = imageData.data[index + 1];
    const b = imageData.data[index + 2];
    const brightness = getBrightness(r, g, b);
    if (brightness > 0.7) {
      sample.push({ r, g, b });
    }
  };

  for (let x = 0; x < width; x += Math.max(1, Math.floor(width / 32))) {
    pushPixel(x, 0);
    pushPixel(x, height - 1);
  }
  for (let y = 0; y < height; y += Math.max(1, Math.floor(height / 32))) {
    pushPixel(0, y);
    pushPixel(width - 1, y);
  }

  if (sample.length === 0) {
    return { r: 255, g: 255, b: 255 };
  }

  const total = sample.reduce(
    (acc, color) => ({
      r: acc.r + color.r,
      g: acc.g + color.g,
      b: acc.b + color.b,
    }),
    { r: 0, g: 0, b: 0 }
  );

  return {
    r: Math.round(total.r / sample.length),
    g: Math.round(total.g / sample.length),
    b: Math.round(total.b / sample.length),
  };
}

export function isLikelyBackgroundPixel(r, g, b, backgroundColor) {
  const brightness = getBrightness(r, g, b);
  const saturation = getSaturation(r, g, b);
  const delta = Math.sqrt(
    (r - backgroundColor.r) ** 2 +
      (g - backgroundColor.g) ** 2 +
      (b - backgroundColor.b) ** 2
  );

  const colorTolerance = 38;
  const brightnessThreshold = 0.78;
  const saturationThreshold = 0.2;

  return (
    (brightness > brightnessThreshold && saturation < saturationThreshold && delta < colorTolerance) ||
    (brightness > 0.9 && saturation < 0.15 && delta < 72)
  );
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

  for (let i = 0; i < imageData.data.length; i += 4) {
    const r = imageData.data[i];
    const g = imageData.data[i + 1];
    const b = imageData.data[i + 2];
    const alpha = imageData.data[i + 3];

    if (alpha === 0) continue;

    if (isLikelyBackgroundPixel(r, g, b, backgroundColor)) {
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
