const fs = require("node:fs/promises");
const path = require("node:path");

const exportToJson = async (fileName, data) => {
  const directory = path.join(__dirname, "../../exports");

  await fs.mkdir(directory, {
    recursive: true,
  });
  const filePath = path.join(directory, fileName);

  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");

  return filePath;
};
const deleteFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
};

module.exports = { exportToJson, deleteFile };
