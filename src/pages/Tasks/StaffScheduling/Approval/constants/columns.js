import { makeDateReadable } from "src/hooks/dateTimeFormatter";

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
    name: "created_at",
    required: true,
    label: "Date Filed",
    align: "left",
    field: "created_at",
    format: (val) => `${makeDateReadable(val)}`,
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
    name: "period_from",
    required: true,
    label: "Date From",
    align: "left",
    field: "period_from",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },

  {
    name: "period_to",
    required: true,
    label: "Date To",
    align: "left",
    field: "period_to",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "view",
    required: true,
    label: "View Schedule",
    align: "center",
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];

export const view_sched_cols = [
  {
    name: "wname",
    required: true,
    label: "Name",
    align: "left",
    field: "Wname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Positn",
    required: true,
    label: "Position",
    align: "left",
    field: "Positn",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Monday",
    required: true,
    label: "Monday",
    align: "left",
    field: "Monday",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "Tuesday",
    required: true,
    label: "Tuesday",
    align: "left",
    field: "Tuesday",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Wednesday",
    required: true,
    label: "Wednesday",
    align: "left",
    field: "Wednesday",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "Thursday",
    required: true,
    label: "Thursday",
    align: "left",
    field: "Thursday",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "Friday",
    required: true,
    label: "Friday",
    align: "left",
    field: "Friday",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "Saturday",
    required: true,
    label: "Saturday",
    align: "left",
    field: "Saturday",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Sunday",
    required: true,
    label: "Sunday",
    align: "left",
    field: "Sunday",
    format: (val) => `${val}`,
    sortable: true,
  },
];

const days = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

const computeRD = (val) => {
  let restday = "";
  let rd_arr = [];

  if (val == "") {
    return "";
  }

  rd_arr = val.split(",");

  for (let i = 0; i < rd_arr.length; i++) {
    restday += days[rd_arr[i]];

    // Add a space between words, but not at the end
    if (i < rd_arr.length - 1) {
      restday += ",";
    }
  }

  return restday;
};
