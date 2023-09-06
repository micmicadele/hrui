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

export const makeDateReadable = (date) => {
  return moment(date).format("dddd, Do of MMMM YYYY");
};

export const makeDateTimeReadable = (date_time) => {
  return moment(date_time).format("h:mm a dddd, Do of MMMM YYYY");
};
