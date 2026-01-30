import connection from "../../../shared/database/access/AccessConnection.js";

export class AccessCustSuggestion {
  async getCustSuggestion(key, value) {
    const KEY_CONFIG = {
      ArtOrd: { table: "[Ordenes de fabricación]", column: `${value}%` },
      WorlesPo: { table: "[Pedidos de clientes]", column: `${value}%` },
      PedPed: { table: "[Pedidos de clientes]", column: `${value}%` },
      PinOrd: { table: "[Ordenes de fabricación]", column: `${value}%` },
      MarPie: { table: "[Ordenes de fabricación]", column: `%${value}%` },
    };
    const config = KEY_CONFIG[key];

    const { table, column } = config;
    console.log(table, column);

    if (!config) {
      throw new Error("Invalid search key");
    }

    const rows = await connection.query(
      `SELECT TOP 10 ${key} FROM ${table} WHERE ${table}.${key} LIKE'${column}' ORDER BY ${table}.${key} DESC`,
    );
    return rows;
  }

  async getAiSuggestion(id) {
    const query = `
  SELECT TOP 1 "NumOrd" AS Category, CStr(NumOrd) AS Suggestion
  FROM [Ordenes de fabricación]
  WHERE CStr(NumOrd) LIKE '${id}%'

  UNION ALL

  SELECT TOP 1 "ArtOrd", ArtOrd
  FROM [Ordenes de fabricación]
  WHERE ArtOrd LIKE '${id}%'

  UNION ALL

  SELECT TOP 1 "PinOrd", PinOrd
  FROM [Ordenes de fabricación]
  WHERE PinOrd LIKE '${id}%'

  UNION ALL

  SELECT TOP 1 "WorlesPo", WorlesPo
  FROM [Pedidos de clientes]
  WHERE WorlesPo LIKE '${id}%'

  UNION ALL

  SELECT TOP 4 "PedPed", PedPed
  FROM [Pedidos de clientes]
  WHERE PedPed LIKE '${id}%'

  UNION ALL

  SELECT TOP 4 "MarPie", MarPie
  FROM [Ordenes de fabricación]
  WHERE MarPie LIKE '%${id}%'
`;

    const results = await connection.query(query);
    console.log(results);

    return results;
  }
}
