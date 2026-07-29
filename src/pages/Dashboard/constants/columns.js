export const monthNames = Object.freeze({
  1: "January",
  2: "February",
  3: "March",
  4: "April",
  5: "May",
  6: "June",
  7: "July",
  8: "August",
  9: "September",
  10: "October",
  11: "November",
  12: "December",
});

export const getMonthName = (month) => monthNames[month];

export const retentionColumns = [
  {
    name: "month",
    required: true,
    label: "Month",
    align: "left",
    field: "month",
    format: (val) => `${val ? getMonthName(val) : ""}`,
    sortable: true,
  },
  {
    name: "total_resigned",
    required: true,
    label: "# of Resignations",
    align: "center",
    field: "total_resigned",
    format: (val) => `${val}`,
  },
];

export const checkMonthName = getMonthName;
export const retention = retentionColumns;
