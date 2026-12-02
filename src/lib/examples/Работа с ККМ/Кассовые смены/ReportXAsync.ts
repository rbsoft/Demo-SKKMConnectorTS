import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class ReportXAsync extends Sample {
    static readonly ClassName = "ReportXAsync";
    static readonly GroupPath = "Работа с ККМ|Кассовые смены";
    static readonly Title = "Асинхронное получение X-отчёта";
    static readonly SortOrder = 9;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        if (await connector.ReportXAsync())
            console.log(`Идентификатор документа: ${connector.DocId}`);
        else
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);

        return connector;
    }
}
