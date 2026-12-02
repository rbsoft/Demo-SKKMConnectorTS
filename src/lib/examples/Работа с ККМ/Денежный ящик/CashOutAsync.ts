import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class CashOutAsync extends Sample {
    static readonly ClassName = "CashOutAsync";
    static readonly GroupPath = "Работа с ККМ|Денежный ящик";
    static readonly Title = "Асинхронная выемка наличных";
    static readonly SortOrder = 7;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin, cashAmount } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        // Сумма выемки наличных из денежного ящика (руб.):
        connector.CashAmount = cashAmount;
        if (await connector.CashOutAsync()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
