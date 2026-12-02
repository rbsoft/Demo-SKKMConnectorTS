import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class GetCashOutList extends Sample {
    static readonly ClassName = "GetCashOutList";
    static readonly GroupPath = "Работа с ККМ|Денежный ящик";
    static readonly Title = "Список выемок";
    static readonly SortOrder = 9;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, fromDate, toDate, shiftNumber, isProcessed } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;

        // Период необязателен (пусто в панели — from/to не уходят):
        connector.FromDate = fromDate;
        connector.ToDate = toDate;
        // Смена и признак обработки необязательны:
        connector.ShiftNumber = shiftNumber;
        connector.IsProcessed = isProcessed;

        if (await connector.GetCashOutList()) {
            for (const report of connector.ReportValues)
                console.log(`${report.Key}: ${report.Value} — ${report.Description}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
