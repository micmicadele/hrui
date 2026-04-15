import moment from "moment";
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

export const getDaysBetween = (date1, date2) => {
  console.log(date1, date2);
  if (!date1 || !date2) {
    return 0;
  }

  const a = moment(date2);
  const b = moment(date1);

  return a.diff(b, "days") + 1;
};
