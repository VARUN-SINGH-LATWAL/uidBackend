import connection from "../../../shared/database/access/AccessConnection.js";
import { calculateWeight } from "../domain/services/WeightCalculator.js";

export class AccessCustomerRepository{
  async getCustomerInfo(key, value) {
    /* -------------------- MAIN ORDER -------------------- */
    const KEY_CONFIG = {
      NumOrd: { table: "o", order: "ASC" },
      ArtOrd: { table: "o", order: "DESC" },
      WorlesPo: { table: "p", order: "ASC" },
      PedPed: { table: "p", order: "ASC" },
      PinOrd: { table: "o", order: "ASC" },
      MarPie: { table: "o", order: "ASC" },
    };

    const config = KEY_CONFIG[key];

    if (!config) {
      throw new Error("Invalid search key");
    }

    const { table, order } = config;

    const rows = await connection.query(
      `SELECT
      TOP 1
    o.NumOrd,
    o.ArtOrd,
    p.WorlesPo,
    o.PinOrd,
    o.MarPie,
    o.Observaciones,
    o.EntOrd,
    o.LanOrd,
    o.FinOrd,
    o.PieOrd,
    o.EntCli,
    o.DtoOrd,
    o.PreOrd,
    o.Location,
    o.Datos,
    O.CoatingType,
    o.InvoiceDetails,
    o.PositionNo,
    a.Composition,
    a.CodArtCli,
    p.PedPed
  FROM ([Ordenes de fabricación] AS o
  LEFT JOIN [Pedidos de clientes] AS p
    ON o.PinOrd = p.NumPed)
  LEFT JOIN [Artículos de clientes] AS a
    ON o.ArtOrd = a.CodArt
  WHERE ${table}.${key} = ${value}
   ORDER BY o.NumOrd ${order}
  `,
    );
    if (!rows.length) return null;
    // return rows

    console.log(rows[0].NumOrd, "pieces");

    const [
      pieces,
      articlePieces,
      externalSteps,
      internalSteps,
      tracking,
      pending,
      madeBefore,
      position,
      refSteelCut,
    ] = await Promise.all([
      connection.query(
        `SELECT UID,GRADE,QTY,OD,LENGTH,ID,ELEMENT
     FROM CarbideOrderHistory  where UID=${rows[0].NumOrd}`,
      ),

      connection.query(
        `SELECT CodPie, NomPie, MatPie, CalPie, DurPie, DiaExt, Longit, DiaInt, ModPie 
              FROM [artículos de clientes (piezas)] WHERE CodArt ='${rows[0].ArtOrd}'`,
      ),

      connection.query(
        `SELECT NumOrd, OrderDate, [ordenes de fabricación (historia/exterior)].NumFas AS NumFas,
       NomPro, Operac, CodPie, CanPie, FecAlbExt, CodProExt, PrePieExt, NumAlbExt, OrderDate
      FROM ([ordenes de fabricación (historia/exterior)]
      LEFT JOIN [fases estandards] ON ([ordenes de fabricación (historia/exterior)].NumFas = [fases estandards].NumFas))
      LEFT JOIN [proveedores] ON ([ordenes de fabricación (historia/exterior)].CodProExt = [proveedores].CodPro)
      WHERE NumOrd = ${rows[0].NumOrd} ORDER BY 
      [ordenes de fabricación (historia/exterior)].OrderDate ASC`,
      ),

      connection.query(
        `SELECT HorIni,HorFin,[Ordenes de fabricación (historia/taller)].NumOrd,Piece,SelectedValues,[Ordenes de fabricación (historia/taller)].NumFas as NumFas,
              [Ordenes de fabricación (historia/taller)].CodPer,[Ordenes de fabricación (historia/taller)].CodMaq,NomPer,TipMaq,CanPie,Operac
               FROM ((([Ordenes de fabricación (historia/taller)] 
               LEFT JOIN [Fases estandards] ON [Ordenes de fabricación (historia/taller)].NumFas = [Fases estandards].NumFas)
               LEFT JOIN [Máquinas] ON [Ordenes de fabricación (historia/taller)].CodMaq = [Máquinas].CodMaq ) 
               LEFT JOIN [Inprocess Inspection] ON [Ordenes de fabricación (historia/taller)].Contador = [Inprocess Inspection].Contador ) 
               LEFT JOIN [Personal] ON [Ordenes de fabricación (historia/taller)].CodPer = [Personal].CodPer 
               WHERE [Ordenes de fabricación (historia/taller)].NumOrd=${rows[0].NumOrd} ORDER BY 
               [Ordenes de fabricación (historia/taller)].HorIni DESC`,
      ),
      connection.query(
        `SELECT [UID], [RecordDate], [Section], [DeviceName] FROM [sectionuid] WHERE [UUID] =${rows[0].NumOrd} ORDER BY [RecordDate] DESC`,
      ),

      connection.query(
        `SELECT [pedidos a proveedor (líneas)].NumPed, pendingQty, FecPed, ProPed, CodPie, 
               [pedidos a proveedor (líneas)].NumFas, PiePed, PrePie, PlaPie, PieRec
        FROM [pedidos a proveedor (líneas)] 
        INNER JOIN [pedidos a proveedor (cabeceras)] 
          ON [pedidos a proveedor (líneas)].NumPed = [pedidos a proveedor (cabeceras)].NumPed
        WHERE [pedidos a proveedor (líneas)].NumOrd = ${rows[0].NumOrd} 
        ORDER BY FecPed ASC`,
      ),

      connection.query(
        `SELECT NumOrd,ArtOrd,FecPed,EntOrd,FinOrd,PlaOrd,PieOrd,[Ordenes de fabricación].Location,[Ordenes de fabricación].Observaciones,
      PreOrd,[Ordenes de fabricación].Datos as Datos FROM ([Ordenes de fabricación] 
        INNER JOIN [Artículos de clientes] ON [Ordenes de fabricación].ArtOrd=[Artículos de clientes].CodArt) 
        INNER JOIN [Pedidos de clientes] ON [Ordenes de fabricación].PinOrd=[Pedidos de clientes].NumPed
         WHERE [Ordenes de fabricación].ArtOrd= '${rows[0].ArtOrd}' ORDER BY [NumOrd] DESC`,
      ),

      connection.query(
        `SELECT NumOrd,PieOrd,FinOrd,TotalNoOfPosition,EntOrd,[Ordenes de fabricación].EntCli,FinOrd,InvoiceDetails,Observaciones,[Ordenes de fabricación].Datos,[Ordenes de fabricación].Location,
              PedPed,NomArt,[Ordenes de fabricación].PositionNo
              FROM ([Ordenes de fabricación] 
              INNER JOIN [Artículos de clientes] ON [Ordenes de fabricación].ArtOrd=[Artículos de clientes].CodArt) 
              INNER JOIN [Pedidos de clientes] ON [Ordenes de fabricación].PinOrd=[Pedidos de clientes].NumPed 
              WHERE [Ordenes de fabricación].PositionNo > 0 and [Ordenes de fabricación].PinOrd= ${rows[0].PinOrd} ORDER BY [Ordenes de fabricación].PositionNo ASC`,
      ),
      connection.query(
        `SELECT [Mecanizados (altas) guardar PML].Fecha2 as [RefDate] ,[Ordenes de fabricación].NumOrd,[Ordenes de fabricación].RefCorte,[Ordenes de fabricación].Location
       as Location FROM [Ordenes de fabricación] LEFT JOIN  [Mecanizados (altas) guardar PML] ON [Ordenes de fabricación].NumOrd = [Mecanizados (altas) guardar PML].NumOrd2 WHERE
        [Ordenes de fabricación].NumOrd= ${rows[0].NumOrd}`,
      ),
    ]);

    const articlePiecesWithWeight = articlePieces.map((piece) => ({
      ...piece,
      weight: calculateWeight(piece),
    }));

    const result = {
      customers: rows,
      pieces,
      articlePieces: articlePiecesWithWeight,
      externalSteps,
      internalSteps,
      tracking,
      pending,
      madeBefore,
      position,
      refSteelCut,
    };

    return result;
  }
}
