// src/lib/cloudinary.js
// Client-side image upload helper with WebP canvas compression,
// upload progress tracking, CDN transformation, and server-side fallback.

const MAX_IMAGE_UPLOAD_BYTES = 15 * 1024 * 1024; // 15MB
const ALLOWED_IMAGE_TYPES = new Set([
  'image/avif',
  'image/gif',
  'image/jpeg',
  'image/pjpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const uploadEndpoint = (cloudName) => `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

export const transformCloudinaryUrl = (url, { width = 800, crop = 'scale' } = {}) => {
  if (!url || typeof url !== 'string' || !url.includes('/upload/')) return url || '';
  const transform = `f_auto,q_auto,c_${crop},w_${width}`;
  return url.replace(/\/upload\/(?:(?:[a-z]_[a-z0-9_]+,?)+[\\/])?/, `/upload/${transform}/`);
};

export const getCloudinarySrcSet = (url, widths = [320, 480, 640, 800, 1200, 1600]) => (
  widths
    .map((width) => `${transformCloudinaryUrl(url, { width })} ${width}w`)
    .join(', ')
);

const validateImageFile = (file, maxBytes) => {
  if (!file) return "No file provided";
  
  const fileName = file.name || "";
  const extMatch = fileName.match(/\.([a-zA-Z0-9]+)$/);
  const ext = extMatch ? extMatch[1].toLowerCase() : "";
  const allowedExtensions = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif', 'heic', 'heif', 'jfif']);
  
  if (ext && !allowedExtensions.has(ext)) {
    return "Only JPG, JPEG, PNG, WEBP, AVIF, HEIC, or GIF images are allowed.";
  }

  if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type) && !allowedExtensions.has(ext)) {
    return "Only JPG, PNG, WEBP, AVIF, HEIC, or GIF images can be uploaded.";
  }
  if (file.size > maxBytes) return `Image must be smaller than ${Math.round(maxBytes / 1024 / 1024)}MB.`;
  return null;
};

const uploadWithXhr = ({ endpoint, formData, onProgress, timeout = 60000 }) => new Promise((resolve, reject) => {
  const xhr = new XMLHttpRequest();
  xhr.open('POST', endpoint);

  let lastUpdate = 0;
  xhr.upload.onprogress = (event) => {
    if (event.lengthComputable && onProgress) {
      const percent = Math.round((event.loaded / event.total) * 100);
      const now = Date.now();
      if (percent === 100 || now - lastUpdate > 250) {
        onProgress(percent);
        lastUpdate = now;
      }
    }
  };

  xhr.onload = () => {
    let data = {};
    try {
      data = JSON.parse(xhr.responseText || '{}');
    } catch {
      reject(new Error('Cloudinary returned an invalid response.'));
      return;
    }

    if (xhr.status < 200 || xhr.status >= 300 || data.error) {
      reject(new Error(data.error?.message || `Cloudinary upload failed with status ${xhr.status}`));
      return;
    }

    resolve(data);
  };

  xhr.onerror = () => {
    const isBlocked = xhr.status === 0;
    reject(new Error(
      isBlocked
        ? 'Network error while uploading to Cloudinary (request blocked or unreachable).'
        : `Network error while uploading to Cloudinary (status ${xhr.status}).`
    ));
  };
  xhr.ontimeout = () => reject(new Error('Cloudinary upload timed out.'));
  xhr.timeout = timeout;
  xhr.send(formData);
});

const uploadWithFetch = async ({ endpoint, formData, timeout = 60000 }) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
    clearTimeout(timer);
    let data = {};
    try {
      data = await res.json();
    } catch {
      throw new Error('Cloudinary returned an invalid response.');
    }
    if (!res.ok || data.error) {
      throw new Error(data.error?.message || `Cloudinary upload failed with status ${res.status}`);
    }
    return data;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
};

export const compressToWebP = (file, maxWidth = 1600, maxHeight = 1600, quality = 0.82) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file provided for image compression."));
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error("Could not initialize 2D canvas context for compression."));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/webp', quality);
          resolve(dataUrl);
        } catch (canvasErr) {
          reject(new Error("Canvas compression failed: " + (canvasErr?.message || canvasErr)));
        }
      };
      img.onerror = () => reject(new Error("Browser failed to decode image."));
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error(reader.error?.message || "Failed to read file from disk."));
    reader.readAsDataURL(file);
  });
};

export const base64ToBlob = (base64Data, contentType = 'image/webp') => {
  if (!base64Data) return new Blob([], { type: contentType });
  const base64 = base64Data.split(',')[1] || base64Data;
  const byteCharacters = atob(base64);
  const byteArray = new Uint8Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteArray[i] = byteCharacters.charCodeAt(i);
  }
  return new Blob([byteArray], { type: contentType });
};

export const sanitizeFileName = (fileName) => {
  if (!fileName) return `jewellery-${Date.now().toString(36)}`;
  const nameWithoutExtension = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
  const clean = nameWithoutExtension
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return clean || `jewellery-${Date.now().toString(36)}`;
};

export const fileToBase64 = (file) => new Promise((resolve, reject) => {
  if (!file) {
    reject(new Error("No file provided to convert to base64."));
    return;
  }
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(new Error(reader.error?.message || "Browser FileReader failed to read image file."));
  reader.readAsDataURL(file);
});

const uploadWithServerProxy = async ({ base64Data, folder, tags, publicId, timeout = 60000 }) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch('/api/upload-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        file: base64Data,
        folder,
        tags,
        public_id: publicId,
      }),
      signal: controller.signal,
    });

    clearTimeout(timer);
    let data = {};
    const text = await res.text();
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Upload proxy endpoint returned HTTP ${res.status}: ${text.slice(0, 100)}`);
    }

    if (!res.ok || data.error) {
      const errMsg = typeof data.error === 'object' ? data.error?.message : data.error;
      throw new Error(errMsg || `Upload proxy failed with status ${res.status}`);
    }

    return data;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
};

export const uploadImage = async (file, folderOrOptions = 'jewellery', maybeOptions = {}) => {
  const folder = typeof folderOrOptions === 'string' ? folderOrOptions : (folderOrOptions?.folder || 'jewellery');
  const options = typeof folderOrOptions === 'object' && folderOrOptions !== null ? folderOrOptions : maybeOptions;
  const isBanner = folder === 'carousel' || (typeof folder === 'string' && folder.includes('banner')) || Boolean(options.isBanner);
  const { 
    onProgress, 
    retries = 1, 
    maxBytes = MAX_IMAGE_UPLOAD_BYTES, 
    timeout = 60000, 
    tags = ['delight-jewellery'],
    base64: precomputedBase64 = null,
    skipCompression = false,
    quality = isBanner ? 0.94 : 0.85,
    maxWidth = isBanner ? 2560 : 1600,
    maxHeight = isBanner ? 1600 : 1600
  } = options;

  const validationError = validateImageFile(file, maxBytes);
  if (validationError) return { url: null, error: validationError };

  try {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName) throw new Error("Cloudinary Cloud Name is missing in environment variables.");
    if (!uploadPreset) throw new Error("Cloudinary upload preset is missing.");

    let uploadFile = file;
    let base64DataForProxy = precomputedBase64;

    try {
      if (!skipCompression && !base64DataForProxy && file && (file instanceof Blob || (file.type && file.type.startsWith('image/')))) {
        const targetMaxWidth = options.maxWidth || maxWidth;
        const targetMaxHeight = options.maxHeight || maxHeight;
        const targetQuality = options.quality || quality;
        const compressedBase64 = await compressToWebP(file, targetMaxWidth, targetMaxHeight, targetQuality);
        base64DataForProxy = compressedBase64;
        const mimeType = 'image/webp';
        const blob = base64ToBlob(compressedBase64, mimeType);
        uploadFile = new File([blob], file.name ? file.name.replace(/\.[^/.]+$/, "") + ".webp" : 'image.webp', { type: mimeType });
      } else if (base64DataForProxy && (!(file instanceof Blob) || file.size === 0)) {
        const blob = base64ToBlob(base64DataForProxy, 'image/webp');
        uploadFile = new File([blob], (file?.name ? file.name.replace(/\.[^/.]+$/, "") : 'image') + ".webp", { type: 'image/webp' });
      }
    } catch (compressionErr) {
      console.warn("Client-side image compression fallback notice:", compressionErr?.message || compressionErr);
    }

    let data = null;
    let lastError = null;

    const uploadTags = tags.length ? tags : (folder ? folder.split('/') : []);
    const uniqueSuffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const publicId = uploadFile.name
      ? `${sanitizeFileName(uploadFile.name)}-${uniqueSuffix}`
      : `jewellery-${uniqueSuffix}`;

    const createFormData = () => {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('upload_preset', uploadPreset);
      if (folder) fd.append('folder', folder);
      if (uploadTags.length > 0) fd.append('tags', uploadTags.join(','));
      if (publicId) fd.append('public_id', publicId);
      return fd;
    };

    // 1. Direct browser upload
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      if (attempt > 0) {
        await new Promise((r) => setTimeout(r, 600 * attempt));
      }

      try {
        try {
          data = await uploadWithXhr({
            endpoint: uploadEndpoint(cloudName),
            formData: createFormData(),
            onProgress,
            timeout,
          });
        } catch (xhrErr) {
          data = await uploadWithFetch({
            endpoint: uploadEndpoint(cloudName),
            formData: createFormData(),
            timeout,
          });
        }

        lastError = null;
        break;
      } catch (error) {
        lastError = error;
      }
    }

    // 2. Server proxy fallback if adblockers block direct upload
    if (!data) {
      try {
        console.warn("Direct Cloudinary upload blocked. Attempting server proxy (/api/upload-image)...", lastError);
        const base64Payload = base64DataForProxy || (await fileToBase64(uploadFile));
        data = await uploadWithServerProxy({
          base64Data: base64Payload,
          folder,
          tags: uploadTags,
          publicId,
          timeout,
        });
        lastError = null;
      } catch (proxyError) {
        console.error("Server proxy upload fallback also failed:", proxyError);
        const directMsg = (lastError instanceof Error ? lastError.message : String(lastError || '')) || 'Direct upload blocked';
        const proxyMsg = (proxyError instanceof Error ? proxyError.message : String(proxyError || '')) || 'Server proxy upload failed';
        lastError = new Error(`${proxyMsg} (Direct: ${directMsg})`);
      }
    }

    if (lastError) {
      throw lastError;
    }

    if (!data?.secure_url) throw new Error("Cloudinary did not return a secure URL.");

    const finalUrl = isBanner
      ? data.secure_url.replace(/\/upload\/(?:[^/]+\/)?(?=v\d|\/)/, '/upload/f_auto,q_auto:best,w_2400/')
      : transformCloudinaryUrl(data.secure_url);

    return {
      url: finalUrl,
      secureUrl: data.secure_url,
      publicId: data.public_id,
      resourceType: data.resource_type,
      format: data.format,
      error: null
    };
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    return { url: null, error: error.message || String(error) };
  }
};

export const uploadToCloudinary = uploadImage;

