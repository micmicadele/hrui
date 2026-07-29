import { printPopUp } from "src/hooks/printUtility";

const BLOB_URL_TTL = 60_000;

export const usePrintBlob = () => {
  const openBlobUrl = (url, title) => {
    const popup = printPopUp(title, url);

    if (popup && url?.startsWith("blob:")) {
      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, BLOB_URL_TTL);
    }

    return popup;
  };

  return {
    openBlobUrl,
  };
};
