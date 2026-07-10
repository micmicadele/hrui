import moment from "moment";

export const getDate = (year, type) => {
  const monthDay = type === "max" ? "/12/31" : "/01/01";

  return moment(`${year}${monthDay}`).format("YYYY/MM/DD");
};

export const hasEventOnDate = (events = [], date) =>
  events.some((event) => event.date === date);

export const getEventDetails = (events = [], date) =>
  events.find((event) => event.date === date);

export const getEventColor = (events = [], date) => {
  const event = getEventDetails(events, date);

  if (!event) {
    return undefined;
  }

  if (event.is_holiday && event.is_restday) {
    return "orange";
  }

  if (event.is_holiday) {
    return "yellow";
  }

  if (event.is_restday) {
    return "blue";
  }

  return undefined;
};

export const eventsFn = hasEventOnDate;
