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
  if (!date1 || !date2) {
    return 0;
  }

  const a = moment(date2);
  const b = moment(date1);

  return a.diff(b, "days") + 1;
};

export const formatAdjustments = (adjustments = []) =>
  adjustments
    .map((adj, index) => {
      const leaveType = adj.adjid == 6 ? "VL" : "SL";
      const suffix = index < adjustments.length - 1 ? " |" : "";

      return `${adj.total} - ${leaveType} ${adj.descript} - (${adj.date})${suffix}`;
    })
    .join(" ");

export const toLeaveNumber = (value) => {
  const parsedValue = Number(value);

  return Number.isFinite(parsedValue) ? parsedValue : 0;
};
