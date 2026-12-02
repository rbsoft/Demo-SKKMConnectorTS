import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class CashInAsync extends Sample {
    static readonly ClassName = "CashInAsync";
    static readonly GroupPath = "Работа с ККМ|Денежный ящик";
    static readonly Title = "Асинхронное внесение наличных";
    static readonly SortOrder = 3;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin, cashAmount } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        // Сумма внесения наличных в денежный ящик (руб.):
        connector.CashAmount = cashAmount;
        if (await connector.CashInAsync()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
