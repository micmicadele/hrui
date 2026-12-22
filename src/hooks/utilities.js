export const getNumbersFromString = (string) => {
  var inputString = string;
  var numbers = inputString.replace(/\D/g, "");

  return parseFloat(numbers);
};

export const reArrangeArray = (array) => {
  if (array?.length > 0) {
    return array.map((item, index) => {
      return { ...item, order: index + 1 };
    });
  }
  return [];
};

export const makeid = (length, type = "string") => {
  let result = "";
  const strings = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const characters = `${type == "string" ? strings : ""}0123456789`;
  const charactersLength = characters.length;
  let counter = 0;
  while (counter < length) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
    counter += 1;
  }
  return result;
};

export const getImage = (empid) => {
  return new Promise((resolve, reject) => {
    // no employee id yet -> do not request ".../photo/null.png"
    if (!empid || empid === "null" || empid === "undefined") {
      reject("Image not found");
      return;
    }

    const filetype = [".png", ".jpg", ".jpeg"];
    let foundUrl = false;

    const checkNextImage = (index) => {
      if (index >= filetype.length || foundUrl) {
        // If foundUrl is true or we've checked all file types, resolve with the result
        if (foundUrl) {
          resolve(img_val);
        } else {
          reject("Image not found");
        }
        return;
      }

      const type = filetype[index];
      const sample = "http://10.128.0.177:9000/photo/" + empid + type;
      const img = new Image();
      img.src = sample;

      img.onload = function () {
        foundUrl = true;
        resolve(sample);
      };

      img.onerror = function () {
        checkNextImage(index + 1); // Check the next file type
      };
    };

    // Start checking images
    checkNextImage(0);
  });
};
