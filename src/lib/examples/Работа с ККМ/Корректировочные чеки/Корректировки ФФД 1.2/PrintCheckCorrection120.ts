import { SkkmConnector, CheckType, CorrectionTypes, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

export class PrintCheckCorrection120 extends Sample {
    static readonly ClassName = "PrintCheckCorrection120";
    static readonly GroupPath = "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.2";
    static readonly Title = "Коррекция прихода 1.2";

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        // NewCheck — очищает предыдущий чек и задаёт тип операции, систему налогообложения
        // CheckType.CorrectionSale задаёт чеку тип операции «коррекция прихода».
        // TaxSystem.Osn задаёт чеку систему налогообложения ОСН (общая).
        connector.NewCheck(CheckType.CorrectionSale, TaxSystem.Osn);

        // Основание коррекции для ФФД 1.2 (позиции в чеке обязательны):
        connector.CorrectionDataType = CorrectionTypes.OnOwn; // самостоятельно (без предписания ФНС); AsPrescribed — по предписанию
        connector.CorrectionDataDate = "2026-10-11"; // дата корректируемого расчёта
        connector.CorrectionDataNumber = "0"; // номер предписания
        connector.CorrectionDataDescription = "Коррекция выручки"; // содержание основания (текст для ФН)

        // Позиция чека коррекции — передаётся в ОФД вместе с суммой оплаты:
        connector.AddPosition("Коррекция", 1, 120, 120, TaxRate.None, // без НДС
            SignCalculationObject.Goods, // предмет расчёта — товар
            SignMethodCalculation.FullPayment, // полный расчёт
            MeasureOfQuantity.Piece); // штуки

        connector.Cash = 120; // сумма наличными

        // Печатаем чек коррекции:
        if (await connector.PrintCheckCorrection120()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
            console.log(`Время операции: ${connector.ServerTime}`);
            console.log(`Адрес сайта уполномоченного органа (ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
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
