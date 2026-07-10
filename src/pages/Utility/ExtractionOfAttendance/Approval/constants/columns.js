export const columns = [
  {
    name: "no",
    required: true,
    label: "#",
    align: "left",
    field: "no",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "division",
    required: true,
    label: "Division",
    align: "left",
    field: "division",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "pay_freq",
    required: true,
    label: "Pay Frequency",
    align: "left",
    field: "pay_freq",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "pay_month",
    required: true,
    label: "Pay Month",
    align: "left",
    field: "pay_month",
    format: (val) => `${Months[val]}`,
    sortable: true,
  },
  {
    name: "pay_year",
    required: true,
    label: "Pay Year",
    align: "left",
    field: "pay_year",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];

const Months = {
  "01": "January",
  "02": "February",

  "03": "March",

  "04": "April",

  "05": "May",

  "06": "June",

  "07": "July",

  "08": "August",

  "09": "September",

  10: "October",

  11: "November",

  12: "December",
};
