const MAX_SIDE = 1600;

const toBlob = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.82));
const toBase64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.split(',')[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

/** Shrinks a picture in the browser, so a big phone screenshot still uploads fast and loads fast. */
export async function preparePicture(file, name) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`"${file.name}" could not be opened. Use a PNG, JPG or WebP picture.`);
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let blob = await toBlob(canvas, 'image/webp');
  let extension = 'webp';
  if (blob?.type !== 'image/webp') { // Some Safari versions cannot write WebP.
    blob = await toBlob(canvas, 'image/jpeg');
    extension = 'jpg';
  }
  const id = crypto.randomUUID().slice(0, 8);
  return {
    path: `/projects/${name || 'project'}-${id}.${extension}`,
    data: await toBase64(blob),
    preview: URL.createObjectURL(blob),
  };
}
