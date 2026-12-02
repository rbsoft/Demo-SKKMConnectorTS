import { SkkmConnector, CheckType, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

/** Маркированный товар с отраслевым реквизитом на позиции (теги 1262–1265). */
export class CheckSample59 extends Sample {
    static readonly ClassName = "CheckSample59";
    static readonly GroupPath = "Работа с ККМ|Печать чеков|Примеры чеков";
    static readonly Title = "Маркировка + отраслевой";
    static readonly SortOrder = 27;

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

        // Пачка сигарет + отраслевой реквизит на позиции (не на чеке).
        const row = connector.AddPosition(
            "Пачка сигарет",
            1,
            150,
            150,
            TaxRate.Vat0, // ставка НДС 0%
            SignCalculationObject.MarkedWithCode, // признак предмета — товар с маркировкой с кодом (33)
            SignMethodCalculation.FullPayment, // полный расчёт
            MeasureOfQuantity.Piece); // мера — штуки
        // Код марки в формате Base64
        row.Cis_Base64 = "MDQ2MDE2NTMwMzU4MjlIO2RWKWJGQUNWVWRHVno=";
        // Идентификатор ФОИВ (тег 1262)
        row.IndustryAttributeIdentifierFoiv = "030";
        // Дата документа-основания
        row.IndustryAttributeDocumentDate = "21.11.2023";
        // Номер документа-основания
        row.IndustryAttributeDocumentNumber = "1944";
        // Значение отраслевого реквизита (тег 1265)
        row.IndustryAttributeAttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";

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
