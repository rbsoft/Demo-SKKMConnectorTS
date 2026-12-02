import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class ReportSettlementAsync extends Sample {
    static readonly ClassName = "ReportSettlementAsync";
    static readonly GroupPath = "Работа с ККМ|Отчеты";
    static readonly Title = "Асинхронный отчёт о расчётах";
    static readonly SortOrder = 1;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        if (await connector.ReportSettlementAsync()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
