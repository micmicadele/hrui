import {
  newDateForMonitoring,
  newTimeForMonitoring,
} from "src/hooks/dateTimeFormatter";

const toDisplayValue = (value) => (value == 0 ? "-" : value);

const buildExportRows = (items, rowMapper) => {
  const tableRows = [];

  items.forEach((item) => {
    item.body.forEach((row) => {
      tableRows.push(rowMapper(item, row));
    });

    tableRows.push([]);
  });

  return tableRows;
};

export const buildFinalizedDtrAllRows = (items) =>
  buildExportRows(items, (item, row) => ({
    fullname: item.head.Wname,
    Position: item.head.Positn,
    Branch: item.head.Division,
    Day: row.trdate,
    inAM: row.in1 ?? "-",
    outAM: row.out1 ?? "-",
    inPM: row.in2 ?? "-",
    outPM: row.out2 ?? "-",
    late: toDisplayValue(row.late),
    undertime: toDisplayValue(row.ut),
    absent: toDisplayValue(row.absent),
    suspension: toDisplayValue(row.sus),
    overtime: toDisplayValue(row.ot),
    overtimecode: toDisplayValue(row.otcode),
    nightdiff: toDisplayValue(row.nd),
    ob: toDisplayValue(row.ob),
    sl: toDisplayValue(row.sl),
    vl: toDisplayValue(row.vl),
    el: toDisplayValue(row.el),
    bl: toDisplayValue(row.bl),
    pml: row.pl + row.ml == 0 ? "-" : row.pl + row.ml,
    wfh: toDisplayValue(row.wfh),
    restday: row.is_rd == 1 ? "Yes" : "-",
    holiday: row.hol == 1 ? "Yes" : "-",
  }));

export const buildFinalizedDtrRangeRows = (items) =>
  buildExportRows(items, (item, row) => ({
    fullname: item.head.Wname,
    Position: item.head.Positn,
    Branch: item.head.Division,
    date: newDateForMonitoring(row.trdate),
    in1: row.in1 ? newTimeForMonitoring(row.in1) : "-",
    out1: row.out1 ? newTimeForMonitoring(row.out1) : "-",
    in2: row.in2 ? newTimeForMonitoring(row.in2) : "-",
    out2: row.out2 ? newTimeForMonitoring(row.out2) : "-",
    late: toDisplayValue(row.late),
    undertime: toDisplayValue(row.ut),
    absent: toDisplayValue(row.absent),
    suspension: toDisplayValue(row.sus),
    overtime: toDisplayValue(row.ot),
    overtimecode: toDisplayValue(row.otcode),
    nd: toDisplayValue(row.nd),
    ob: toDisplayValue(row.ob),
    sl: toDisplayValue(row.sl),
    vl: toDisplayValue(row.vl),
    el: toDisplayValue(row.el),
    bl: toDisplayValue(row.bl),
    pml: row.pl + row.ml == 0 ? "-" : row.pl + row.ml,
    wfh: toDisplayValue(row.wfh),
    restday: row.is_rd == 0 ? "-" : row.is_rd,
    holiday: row.hol == 0 ? "-" : row.hol,
  }));
