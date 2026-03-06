import moment from "moment/moment";

export const formatDate = (inputDate) => {
  let date, month, year;

  var dateNew = new Date(inputDate);

  date = dateNew.getDate();
  month = dateNew.getMonth() + 1;
  year = dateNew.getFullYear();

  date = date.toString().padStart(2, "0");

  month = month.toString().padStart(2, "0");

  return `${year}/${month}/${date}`;
};

export const DateDisplay = (date, type = "short", format = "") => {
  const newDate = new Date(date);
  const formatDate = newDate.toLocaleDateString("en-US", {
    month: type,
    day: "2-digit",
    year: "numeric",
  });

  if (format === "YYYY/MM/DD") {
    const [month, day, year] = formatDate.split("/");
    return `${year}/${month}/${day}`;
  }
  if (format === "MM/DD/YYYY") {
    const [month, day, year] = formatDate.split("/");
    return `${month}/${day}/${year}`;
  }

  return formatDate;
};

export const makeDateReadable = (date) => {
  return moment(date).format("dddd, Do of MMMM YYYY");
};

export const makeDateTimeReadable = (date_time) => {
  return moment(date_time).format("h:mm a dddd, Do of MMMM YYYY");
};

export const newFormatDate = (date_time) => {
  return moment(date_time).format("h:mm a, Do of MMM YYYY");
};

export const newDateTime = (date_time) => {
  return moment(date_time).format("hh:mm A");
};

export const shortenDate = (date_time) => {
  return moment(date_time).format("MMMM DD, YYYY");
};

export const makeDateReadableBasic = (date) => {
  return moment(date).format("LL");
};

export const newDateTimeForMonitoring = (date_time) => {
  return moment(date_time).format("YYYY-MM-DD hh:mm A");
};

export const newDateForMonitoring = (date_time) => {
  return moment(date_time).format("YYYY-MM-DD");
};

export const newTimeForMonitoring = (date_time) => {
  return moment(date_time).format("hh:mm A");
};
