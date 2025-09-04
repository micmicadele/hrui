export const columns = [
  {
    name: "type",
    required: true,
    label: "Type of SSS Premium",
    align: "left",
    field: "type",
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

export const premiums = {
  SSS: [
    {
      name: "Range1",
      required: true,
      label: "Range 1",
      align: "left",
      field: "Range1",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },
    {
      name: "Range2",
      required: true,
      label: "Range 2",
      align: "left",
      field: "Range2",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },

    {
      name: "MSC",
      required: true,
      label: "MSC",
      align: "left",
      field: "MSC",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },

    {
      name: "ERCon",
      required: true,
      label: "Employer Contribution",
      align: "left",
      field: "ERCon",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },
    {
      name: "EECon",
      required: true,
      label: "Employee Contribution",
      align: "left",
      field: "EECon",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },
    {
      name: "ERec",
      required: true,
      label: "Employee`s Compensation",
      align: "left",
      field: "ERec",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },

    {
      name: "action",
      required: true,
      label: "Action",
      align: "left",
    },
  ],
  MPF: [
    {
      name: "range1",
      required: true,
      label: "Range 1",
      align: "left",
      field: "range1",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },
    {
      name: "range2",
      required: true,
      label: "Range 2",
      align: "left",
      field: "range2",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },

    {
      name: "er",
      required: true,
      label: "Employer",
      align: "left",
      field: "er",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },
    {
      name: "ee",
      required: true,
      label: "Employee",
      align: "left",
      field: "ee",
      format: (val) => {
        const num = parseFloat(val);
        return `${isNaN(num) ? 0 : num.toFixed(2)}`;
      },
      sortable: true,
    },

    {
      name: "action",
      required: true,
      label: "Action",
      align: "left",
    },
  ],
};
