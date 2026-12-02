import { SkkmConnector, CheckType, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

/** Возврат чека покупки (отмена выплаты по покупке). */
export class CheckSample06 extends Sample {
    static readonly ClassName = "CheckSample06";
    static readonly GroupPath = "Работа с ККМ|Печать чеков|Примеры чеков";
    static readonly Title = "Возврат расхода";
    static readonly SortOrder = 4;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира (необязательно):
        connector.CashierVatin = cashierVatin;
        // NewCheck — очищает предыдущий чек и задаёт тип операции, систему налогообложения
        // CheckType.PurchaseReturn задаёт чеку тип операции «возврат расхода».
        // TaxSystem.Osn задаёт чеку систему налогообложения ОСН (общая).
        connector.NewCheck(CheckType.PurchaseReturn, TaxSystem.Osn);
        // Добавляем позицию в чек (отмена выплаты по чеку «покупка»):
        const line1 = connector.AddPosition("Вода 1л.",
            1,
            50,
            50,
            TaxRate.None, // без НДС
            SignCalculationObject.Goods, // предмет расчёта — товар
            SignMethodCalculation.FullPayment, // способ расчёта — полный расчёт
            MeasureOfQuantity.Piece); // мера — штуки
        line1.TaxSum = 0; // сумма НДС по строке
        connector.Cash = 50; // сумма наличными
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
