import { SkkmConnector, CheckType, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

/**
 * Частичное выбытие штучного маркированного товара (пачка, ФФД 1.2, тег 1291):
 * количество предмета расчёта = 1 (одна потребительская упаковка с КМ),
 * дробь числитель/знаменатель = сколько единиц из упаковки продаём / сколько единиц в упаковке.
 * Пример: 1/2 — половина упаковки. Числитель строго меньше знаменателя, оба ≠ 0.
 */
export class CheckSampleFractional extends Sample {
    static readonly ClassName = "CheckSampleFractional";
    static readonly GroupPath = "Работа с ККМ|Печать чеков|Примеры чеков";
    static readonly Title = "Дробная маркировка";
    static readonly SortOrder = 26;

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

        // Штучный маркированный товар: Quantity = 1 (упаковка с одним КМ),
        // частичная реализация — через FractionalQuantity (тег 1291), не через Quantity < 1.
        const row = connector.AddPosition(
            "Пачка сигарет",
            1, // количество предмета расчёта — одна маркированная упаковка
            80,
            80,
            TaxRate.Vat20, // ставка НДС 20%
            SignCalculationObject.MarkedWithCode, // признак предмета — товар с маркировкой с кодом (33)
            SignMethodCalculation.FullPayment, // полный расчёт
            MeasureOfQuantity.Piece); // мера — штуки
        // Дробное количество маркированного товара (тег 1291): 1 из 2 единиц в упаковке
        row.FractionalQuantityNumerator = 1; // числитель (тег 1293) — сколько продаём
        row.FractionalQuantityDenominator = 2; // знаменатель (тег 1294) — единиц в упаковке с этим КМ
        // Код марки в формате Base64
        row.Cis_Base64 = "MDEwNDYyOTMwODg3NzA0NDIxRHprY1l0Mh04MDA1MDkwMDAwHTkzZEdWeg==";

        connector.Cash = 80; // сумма наличными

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
