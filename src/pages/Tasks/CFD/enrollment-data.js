const getFirstValue = (record, fields, fallback = "") => {
  for (const field of fields) {
    const value = record?.[field];

    if (
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ""
    ) {
      return typeof value === "string" ? value.trim() : value;
    }
  }

  return fallback;
};

export const normalizeEnrollment = (record = {}) => {
  const details = Array.isArray(record) ? record[0] ?? {} : record;

  return {
    empId: getFirstValue(details, ["empId", "EmpID", "empid", "employee_id"]),
    employeeName: getFirstValue(details, [
      "employeeName",
      "EmployeeName",
      "name",
      "Name",
      "wname",
      "Wname",
    ]),
    dateHired: getFirstValue(details, [
      "dateHired",
      "DateHired",
      "dHired",
      "Dhired",
    ]),
    position: getFirstValue(details, ["position", "Position", "positn"]),
    branch: getFirstValue(details, ["branch", "Branch", "division"]),
    department: getFirstValue(details, ["department", "Department"]),
    presentAddress: getFirstValue(details, [
      "presentAddress",
      "PresentAddress",
      "present_address",
    ]),
    provincialAddress: getFirstValue(details, [
      "provincialAddress",
      "ProvincialAddress",
      "provincial_address",
    ]),
    hunit: getFirstValue(details, ["hunit", "HUnit"]),
    hstreet: getFirstValue(details, ["hstreet", "HStreet"]),
    hlot: getFirstValue(details, ["hlot", "HLot"]),
    hbuilding: getFirstValue(details, ["hbuilding", "HBuilding"]),
    hsubd: getFirstValue(details, ["hsubd", "HSubd"]),
    hregion: getFirstValue(details, ["hregion", "HRegion"]),
    hprovince: getFirstValue(details, ["hprovince", "HProvince"]),
    hcity: getFirstValue(details, ["hcity", "HCity"]),
    hbrgy: getFirstValue(details, ["hbrgy", "HBrgy"]),
    punit: getFirstValue(details, ["punit", "PUnit"]),
    pstreet: getFirstValue(details, ["pstreet", "PStreet"]),
    plot: getFirstValue(details, ["plot", "PLot"]),
    pbuilding: getFirstValue(details, ["pbuilding", "PBuilding"]),
    psubd: getFirstValue(details, ["psubd", "PSubd"]),
    pregion: getFirstValue(details, ["pregion", "PRegion"]),
    pprovince: getFirstValue(details, ["pprovince", "PProvince"]),
    pcity: getFirstValue(details, ["pcity", "PCity"]),
    pbrgy: getFirstValue(details, ["pbrgy", "PBrgy"]),
    is_same: Boolean(getFirstValue(details, ["is_same", "isSame"], false)),
    presentAddressPhoto: getFirstValue(details, [
      "presentAddressPhoto",
      "PresentAddressPhoto",
      "present_address_photo",
      "present_address_photo_url",
      "hphoto",
      "hPhoto",
      "HPhoto",
      "Hphoto",
    ]),
    provincialAddressPhoto: getFirstValue(details, [
      "provincialAddressPhoto",
      "ProvincialAddressPhoto",
      "provincial_address_photo",
      "provincial_address_photo_url",
      "pphoto",
      "pPhoto",
      "PPhoto",
      "Pphoto",
    ]),
    addedBy: getFirstValue(details, ["addedBy", "AddedBy"], ""),
    approved: getFirstValue(details, ["approved", "Approved"]),
    status: getFirstValue(details, ["status", "Status"]),
    is_hr: 0,
  };
};

