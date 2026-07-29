import { apiClient } from "src/services/api/client";

const DEFAULT_PRINT_MIME_TYPE = "application/pdf";

const createBlobUrl = (data, mimeType = DEFAULT_PRINT_MIME_TYPE) => {
  const blob =
    data instanceof Blob ? data : new Blob([data], { type: mimeType });

  return window.URL.createObjectURL(blob);
};

const normalizeBlobError = async (error) => {
  const blob = error?.response?.data;

  if (!(blob instanceof Blob)) {
    throw error;
  }

  try {
    const text = await blob.text();
    error.response.data = JSON.parse(text);
  } catch {
    error.response.data = {
      message: "Failed to generate the requested document.",
    };
  }

  throw error;
};

export const requestPrintBlob = async ({
  method = "get",
  url,
  data,
  mimeType = DEFAULT_PRINT_MIME_TYPE,
  ...config
}) => {
  try {
    const response = await apiClient.request({
      method,
      url,
      data,
      responseType: "blob",
      headers: {
        Accept: mimeType,
        ...(config.headers ?? {}),
      },
      ...config,
    });

    return createBlobUrl(response.data, mimeType);
  } catch (error) {
    await normalizeBlobError(error);
  }
};
