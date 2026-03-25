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
    name: "in1",
    required: true,
    label: "In 1",
    align: "left",
    field: "in1",
    format: (val) => `${val ? val : "-"}`,
    sortable: true,
  },

  {
    name: "out1",
    required: true,
    label: "Out 1",
    align: "left",
    field: "out1",
    format: (val) => `${val ? val : "-"}`,
    sortable: true,
  },
  {
    name: "in2",
    required: true,
    label: "In 2",
    align: "left",
    field: "in2",
    format: (val) => `${val ? val : "-"}`,
    sortable: true,
  },

  {
    name: "out2",
    required: true,
    label: "Out 2",
    align: "left",
    field: "out2",
    format: (val) => `${val ? val : "-"}`,
    sortable: true,
  },
  {
    name: "rd",
    required: true,
    label: "Rest Day",
    align: "left",
    field: "rd",
    format: (val) => `${computeRD(val)}`,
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
