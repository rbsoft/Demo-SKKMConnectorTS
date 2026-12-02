import { SkkmConnector, CheckType, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

/** Одна позиция и все виды оплаты в одном чеке (сумма 100 ₽ по 20 ₽ на каждый вид). */
export class CheckSample11 extends Sample {
    static readonly ClassName = "CheckSample11";
    static readonly GroupPath = "Работа с ККМ|Печать чеков|Примеры чеков";
    static readonly Title = "Смешанная оплата";
    static readonly SortOrder = 9;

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
        // Добавляем одну позицию — на неё ниже разнесены все виды оплаты.
        const line1 = connector.AddPosition("Вода 1л.",
            1,
            100,
            100,
            TaxRate.None, // без НДС
            SignCalculationObject.Goods, // предмет расчёта — товар
            SignMethodCalculation.FullPayment, // полный расчёт
            MeasureOfQuantity.Piece); // штуки
        line1.TaxSum = 0; // сумма НДС по строке
        // Виды оплаты в одном чеке (сумма всех = сумме чека 100 ₽):
        connector.Cash = 20; // наличными
        connector.ElectronicPayment = 20; // безналичными
        connector.AdvancePayment = 20; // предоплатой (зачёт аванса)
        connector.Credit = 20; // постоплатой (в кредит)
        connector.CashProvision = 20; // встречным предоставлением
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
