import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class CloseShiftAsync extends Sample {
    static readonly ClassName = "CloseShiftAsync";
    static readonly GroupPath = "Работа с ККМ|Кассовые смены";
    static readonly Title = "Асинхронное закрытие смены";
    static readonly SortOrder = 5;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        if (await connector.CloseShiftAsync())
            console.log(`Идентификатор документа: ${connector.DocId}`);
        else
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);

        return connector;
    }
}
