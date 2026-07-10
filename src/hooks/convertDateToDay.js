import moment from "moment";

export const formatDate = (dateString) => {
  const date = moment(dateString, "YYYY-MM-DD");
  const day = date.format("Do");
  const weekday = date.format("ddd");
  return `${day} ${weekday}`;
};
