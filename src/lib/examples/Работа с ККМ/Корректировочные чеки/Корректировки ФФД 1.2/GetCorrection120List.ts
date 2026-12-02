import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

export class GetCorrection120List extends Sample {
    static readonly ClassName = "GetCorrection120List";
    static readonly GroupPath = "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.2";
    static readonly Title = "Список чеков коррекции 1.2";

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

        if (await connector.GetCorrection120List()) {
            for (const report of connector.ReportValues)
                console.log(`${report.Key}: ${report.Value} — ${report.Description}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
