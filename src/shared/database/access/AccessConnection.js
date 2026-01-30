// src/shared/database/access/AccessConnection.js
import ADODB from "node-adodb";
import dotenv from "dotenv";

dotenv.config();

const connection = ADODB.open(
  `Provider=Microsoft.ACE.OLEDB.12.0;Data Source=${process.env.ACCESS_DB_PATH};`
);

export default connection;
