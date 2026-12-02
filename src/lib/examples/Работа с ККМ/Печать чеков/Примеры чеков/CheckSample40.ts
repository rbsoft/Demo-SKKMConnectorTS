import { SkkmConnector, BarcodeType, CheckType, MeasureOfQuantity, PrintAlignment, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

/** Приход (все штрихкоды) */
export class CheckSample40 extends Sample {
    static readonly ClassName = "CheckSample40";
    static readonly GroupPath = "Работа с ККМ|Печать чеков|Примеры чеков";
    static readonly Title = "Штрихкоды";
    static readonly SortOrder = 29;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        connector.NewCheck(CheckType.Sale, TaxSystem.Osn);

        connector.AddPosition(
            "Вода 1л.",
            1,
            1,
            1,
            TaxRate.Vat0,
            SignCalculationObject.Goods,
            SignMethodCalculation.FullPayment,
            MeasureOfQuantity.Piece);

        // Значения и типы — как в демо 1С (QR передан строкой Base64)
        connector.AddBarcode(BarcodeType.QR, "aHR0cHM6Ly9zaG9wLnJ1L2NoZWNr", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.EAN13, "4601234567890", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.EAN8, "46012346", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.CODE128, "ABC-12345", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.CODE39, "CODE39-TEST", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.CODE93, "CODE93", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.PDF417, "pdf417-payload", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.UPCA, "012345678905", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.UPCE, "01234565", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.ITF, "1234567890", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.CODABAR, "A123456A", PrintAlignment.Center);
        connector.AddBarcode(BarcodeType.CODE32, "01234567", PrintAlignment.Center);

        connector.Cash = 1;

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
