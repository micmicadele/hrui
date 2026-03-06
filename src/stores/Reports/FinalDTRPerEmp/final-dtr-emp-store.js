import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import {
  newDateForMonitoring,
  newTimeForMonitoring,
} from "src/hooks/dateTimeFormatter";

const storeName = "finalized-dtr-store";

export const useFinalizedDTRStore = defineStore(storeName, () => {
  const getCutoff = async (particulars, type) => {
    const response = await api.post(`/api/reports/finalized-dtr/get-cutoff`, {
      particulars: particulars,
      type: type,
    });

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const print = async (formData) => {
    const response = await api.post(
      `/api/reports/finalized-dtr/print`,
      formData,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

  const printAll = async (formData) => {
    if (formData.typeOfDoc == "print") {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-all`,
        formData,
        {
          responseType: "blob",
          headers: {
            Accept: "application/pdf",
          },
        }
      );

      const { data } = response;

      const blob = new Blob([data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      return url;
    } else {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-all`,
        formData
      );

      const { data } = response;
      const tableRows = [];

      data.forEach((item) => {
        item.body.forEach((row) => {
          tableRows.push({
            fullname: item.head.Wname,
            Position: item.head.Positn,
            Branch: item.head.Division,
            Day: row.trdate,
            inAM: row.in1 ?? "-",
            outAM: row.out1 ?? "-",
            inPM: row.in2 ?? "-",
            outPM: row.out2 ?? "-",
            late: row.late == 0 ? "-" : row.late,
            undertime: row.ut == 0 ? "-" : row.ut,
            absent: row.absent == 0 ? "-" : row.absent,
            suspension: row.sus == 0 ? "-" : row.sus,
            overtime: row.ot == 0 ? "-" : row.ot,
            overtimecode: row.otcode == 0 ? "-" : row.otcode,
            nightdiff: row.nd == 0 ? "-" : row.nd,
            ob: row.ob == 0 ? "-" : row.ob,
            sl: row.sl == 0 ? "-" : row.sl,
            vl: row.vl == 0 ? "-" : row.vl,
            el: row.el == 0 ? "-" : row.el,
            bl: row.bl == 0 ? "-" : row.bl,
            pml: row.pl + row.ml == 0 ? "-" : row.pl + row.ml,
            wfh: row.wfh == 0 ? "-" : row.wfh,
            restday: row.is_rd == 1 ? "Yes" : "-",
            holiday: row.hol == 1 ? "Yes" : "-",
          });
        });

        tableRows.push([]);
      });

      return tableRows;
    }
  };

  const printRange = async (formData) => {
    if (formData.typeOfDoc == "print") {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-range`,
        formData,
        {
          responseType: "blob",
          headers: {
            Accept: "application/pdf",
          },
        }
      );

      const { data } = response;

      const blob = new Blob([data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      return url;
    } else {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-range`,
        formData
      );

      const { data } = response;
      const tableRows = [];

      data.forEach((item) => {
        item.body.forEach((row) => {
          tableRows.push({
            fullname: item.head.Wname,
            Position: item.head.Positn,
            Branch: item.head.Division,
            date: newDateForMonitoring(row.trdate),
            in1: row.in1 ? newTimeForMonitoring(row.in1) : "-",
            out1: row.out1 ? newTimeForMonitoring(row.out1) : "-",
            in2: row.in2 ? newTimeForMonitoring(row.in2) : "-",
            out2: row.out2 ? newTimeForMonitoring(row.out2) : "-",
            late: row.late == 0 ? "-" : row.late,
            undertime: row.ut == 0 ? "-" : row.ut,
            absent: row.absent == 0 ? "-" : row.absent,
            suspension: row.sus == 0 ? "-" : row.sus,
            overtime: row.ot == 0 ? "-" : row.ot,
            overtimecode: row.otcode == 0 ? "-" : row.otcode,
            nd: row.nd == 0 ? "-" : row.nd,
            ob: row.ob == 0 ? "-" : row.ob,
            sl: row.sl == 0 ? "-" : row.sl,
            vl: row.vl == 0 ? "-" : row.vl,
            el: row.el == 0 ? "-" : row.el,
            bl: row.bl == 0 ? "-" : row.bl,
            pml: row.pl + row.ml == 0 ? "-" : row.pl + row.ml,
            wfh: row.wfh == 0 ? "-" : row.wfh,
            restday: row.is_rd == 0 ? "-" : row.is_rd,
            holiday: row.hol == 0 ? "-" : row.hol,
          });
        });

        tableRows.push([]);
      });

      return tableRows;
    }
  };
  return { getCutoff, print, printAll, printRange };
});
