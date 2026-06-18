const { createApp } = require("./app");
const { readConfig } = require("./config");

const config = readConfig();
const app = createApp();

app.listen(config.port, () => {
  console.log(`Mini app IAM listening on ${config.appBaseUrl}`);
});
