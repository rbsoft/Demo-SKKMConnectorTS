import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class PrintCheckCopy extends Sample {
    static readonly ClassName = "PrintCheckCopy";
    static readonly GroupPath = "Работа с ККМ|Печать чеков";
    static readonly Title = "Копия чека по id";
    static readonly NeedDocumentId = true;
    static readonly SortOrder = 2;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin, documentId } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира (необязательно):
        connector.CashierVatin = cashierVatin;
        // DocId ранее пробитого чека (PrintCheck*, GetCheckList или панель) — по нему печатают копию на ленте:
        connector.DocId = documentId;
        if (await connector.PrintCheckCopy()) {
            console.log("Копия распечатана!");
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
