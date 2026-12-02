import { SkkmConnector, CheckType, CorrectionTypes, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

export class PrintCheckCorrection105Async extends Sample {
    static readonly ClassName = "PrintCheckCorrection105Async";
    static readonly GroupPath = "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.0.5";
    static readonly Title = "Асинхронная печать коррекции 1.0.5";
    static readonly DocumentIdOptional = true;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin, documentId } = this;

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

        // Id документа для повторной печати (необязательно, задаётся после NewCheck): если чек
        // с таким DocId уже есть, сервер новый не создаст, а напечатает его повторно.
        if (documentId.length > 0)
            // Идентификатор документа (DocId) — из прошлого вызова:
            connector.DocId = documentId;

        // Основание коррекции (теги 1173–1177 ФФД 1.0.5):
        connector.CorrectionDataType = CorrectionTypes.OnOwn; // самостоятельно (без предписания ФНС); AsPrescribed — по предписанию
        connector.CorrectionDataDate = "2026-10-11T15:30:00"; // дата совершения корректируемого расчёта
        connector.CorrectionDataNumber = "0"; // номер предписания налогового органа; «0» — без предписания
        connector.AdditionalAttribute = "2474536032";

        connector.Cash = 100; // сумма наличными (итог коррекции)

        // Сумма НДС по ставке 20%. Остальные ставки: SumTaxNone, SumTax0, SumTax5, SumTax105,
        // SumTax7, SumTax107, SumTax10, SumTax110, SumTax18, SumTax118, SumTax120, SumTax22, SumTax122.
        // Позиции в чек коррекции ФФД 1.0.5 не передаются.
        connector.SumTax20 = 16.67;
        if (await connector.PrintCheckCorrection105Async()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
