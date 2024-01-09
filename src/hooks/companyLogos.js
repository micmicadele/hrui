import ChapelsLogo from "src/assets/chapels.jpg";
import PLMLogo from "src/assets/primelegacy.png";
import VenturesLogo from "src/assets/batven.jpg";
import GardensLogo from "src/assets/eg_logo.png";
import CrematoryLogo from "src/assets/ecc_logo.png";
import ConstructionLogo from "src/assets/egcdc_logo.jpg";

const logos = {
  Chapels: ChapelsLogo,
  KIA: PLMLogo,
  Ventures: VenturesLogo,
  Gardens: GardensLogo,
  Crematory: CrematoryLogo,
  Construction: ConstructionLogo,
};

export const checkLogo = (brName) => {
  var branch = brName;

  if (branch == "Eternal Chapels - Batangas") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Divisoria") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Naga") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Cagayan De Oro") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Cabuyao") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Cabanatuan") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Head Office") {
    return logos["Chapels"];
  } else if (branch == "KIA - Batangas") {
    return logos["KIA"];
  } else if (branch == "Batangas Ventures") {
    return logos["Ventures"];
  } else if (branch == "Eternal Crematory - Head Office") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Baesa") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Balagtas") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Binan") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Cabanatuan") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Cagayan De Oro") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Dagupan") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Lipa") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Naga") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Sta. Rosa") {
    return logos["Crematory"];
  } else if (branch == "Eternal Construction - Baesa") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Batangas") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Binan") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Cabanatuan") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Cabuyao") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Cagayan De Oro") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Concepcion") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Dagupan") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Lipa") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Naga") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Sta. Rosa") {
    return logos["Construction"];
  } else {
    return logos["Gardens"];
  }
};
