import moment from "moment";

export const getDate = (year, type, startPeriod = null) => {
  const startDate = startPeriod ? moment(startPeriod) : moment(`${year}/01/01`);
  const plus30Days = startDate.clone().add(30, "days");
  const currentDate = moment();

  let date;

  if (type === "min") {
    // Minimum date: start of the year
    date = moment(`${year}/01/01`);
  } else if (type === "max") {
    // Maximum date: +30 days from startPeriod or current date, whichever is earlier
    date = moment.min(plus30Days, currentDate);
  } else if (type === "current") {
    date = currentDate;
  }

  return date.format("YYYY/MM/DD");
};
