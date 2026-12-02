import { SkkmConnector, CheckType, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class PrintCheck extends Sample {
    static readonly ClassName = "PrintCheck";
    static readonly GroupPath = "Работа с ККМ|Печать чеков";
    static readonly Title = "Печать чека (базовый)";
    static readonly SortOrder = 0;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира (необязательно):
        connector.CashierVatin = cashierVatin;
        // NewCheck — очищает предыдущий чек и задаёт тип операции, систему налогообложения
        // CheckType.Sale задаёт чеку тип операции «приход».
        // TaxSystem.Osn задаёт чеку систему налогообложения ОСН (общая).
        connector.NewCheck(CheckType.Sale, TaxSystem.Osn);

        // Добавляем позицию в чек: товар, полная оплата, 1 шт. × 150 ₽ = 150 ₽.
        connector.AddPosition("Кофе американо", 1, 150, 150, TaxRate.Vat20,
            SignCalculationObject.Goods, // предмет расчёта — товар
            SignMethodCalculation.FullPayment); // способ расчёта — полный расчёт
        connector.Cash = 150; // сумма наличными
        if (await connector.PrintCheck()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
            console.log(`Время операции: ${connector.ServerTime}`);
            console.log(`Адрес сайта уполномоченного органа(ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
            console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
            console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
            console.log(`Номер смены: ${connector.ShiftNumber}`);
            console.log(`Номер чека: ${connector.CheckNumber}`);
            console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
            console.log(`ФП чека: ${connector.FiscalSign}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
