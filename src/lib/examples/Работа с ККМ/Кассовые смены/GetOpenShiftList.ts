import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class GetOpenShiftList extends Sample {
    static readonly ClassName = "GetOpenShiftList";
    static readonly GroupPath = "Работа с ККМ|Кассовые смены";
    static readonly Title = "Список открытий смен";
    static readonly SortOrder = 2;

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

        if (await connector.GetOpenShiftList()) {
            for (const report of connector.ReportValues)
                console.log(`${report.Key}: ${report.Value} — ${report.Description}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
