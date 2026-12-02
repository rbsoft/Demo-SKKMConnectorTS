import { SkkmConnector, CheckType, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

/**
 * СНО задаётся на весь чек — разные системы нельзя смешать в одном запросе.
 * Этот пример: УСН доход минус расход.
 */
export class CheckSample27 extends Sample {
    static readonly ClassName = "CheckSample27";
    static readonly GroupPath = "Работа с ККМ|Печать чеков|Примеры чеков";
    static readonly Title = "УСН Д-Р";
    static readonly SortOrder = 12;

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
        // TaxSystem.UsnDr задаёт чеку систему налогообложения УСН доход минус расход.
        connector.NewCheck(CheckType.Sale, TaxSystem.UsnDr);
        // Добавляем позицию в чек (СНО уже задана в NewCheck — УСН доход минус расход).
        const line1 = connector.AddPosition("Вода 1л.",
            1,
            20,
            20,
            TaxRate.None, // без НДС
            SignCalculationObject.Goods, // предмет расчёта — товар
            SignMethodCalculation.FullPayment, // способ расчёта — полный расчёт
            MeasureOfQuantity.Piece); // мера количества — штуки
        line1.TaxSum = 0; // сумма НДС по строке
        connector.Cash = 20; // сумма наличными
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
