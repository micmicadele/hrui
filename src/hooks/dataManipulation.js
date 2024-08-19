import { Notify } from "quasar";

export const truncateData = (content, limiter) => {
  if (content.length > limiter) {
    const truncatedContent = content.slice(0, limiter);
    return truncatedContent + "...";
  }
  return content;
};

export const copyText = (text) => {
  navigator.clipboard.writeText(text);

  Notify.create({ type: "positive", message: "Copied to clipboard!" });
};
