export const MAX_ADDRESS_PHOTOS = 3;

export const normalizePhotos = (value) => {
  if (!value) return [];
  if (typeof value === "string" && value.trim().startsWith("[")) {
    try {
      return normalizePhotos(JSON.parse(value));
    } catch {
      return [value];
    }
  }
  return (Array.isArray(value) ? value : [value]).filter(Boolean);
};

export const appendAddressPhotos = (payload, field, value) => {
  const photos = normalizePhotos(value);
  photos
    .filter((photo) => photo instanceof File)
    .forEach((photo) => {
      payload.append(`${field}[]`, photo);
    });
  payload.append(
    `${field}Retained`,
    JSON.stringify(photos.filter((photo) => typeof photo === "string"))
  );
};
