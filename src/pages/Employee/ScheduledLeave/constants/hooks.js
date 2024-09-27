import moment from "moment";

export const getDate = (year, type) => {
  let month_day = "/01/01";

  if (type == "max") {
    month_day = "/12/31";
  }

  return moment(year + `${month_day}`).format("YYYY/MM/DD");
};

export const eventsFn = (events, date) => {
  return events.some((event) => event.date === date);
};

export const getEventDetails = (events, date) => {
  const event = events.find((event) => event.date === date);
  console.log(event);
  return event;
};

export const getEventColor = (events, date) => {
  // Find the event associated with the current date
  const event = events.find((event) => event.date === date);

  if (event) {
    // Prioritize the combined case (holiday + rest day)
    if (event.is_holiday && event.is_restday) {
      return "orange"; // Both holiday and rest day
    }
    if (event.is_holiday) {
      return "yellow"; // Holiday color
    }
    if (event.is_restday) {
      return "blue"; // Rest day color
    }
  }
};
