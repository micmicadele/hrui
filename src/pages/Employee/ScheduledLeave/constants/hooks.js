import moment from "moment";

export const getDate = (year, type) => {
  let month_day = "/01/01";

  if (type == "max") {
    month_day = "/12/31";
  }

  return moment(year + `${month_day}`).format("YYYY/MM/DD");
};
