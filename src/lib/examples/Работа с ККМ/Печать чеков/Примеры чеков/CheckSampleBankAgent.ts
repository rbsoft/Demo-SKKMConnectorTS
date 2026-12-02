import { SkkmConnector, AgentType, CheckType, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

/** Банковский платёжный агент в заголовке (AgentSign = 0) + оператор перевода — как в демо 1С. */
export class CheckSampleBankAgent extends Sample {
    static readonly ClassName = "CheckSampleBankAgent";
    static readonly GroupPath = "Работа с ККМ|Печать чеков|Примеры чеков";
    static readonly Title = "Банковский агент";
    static readonly SortOrder = 16;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира (необязательно):
        connector.CashierVatin = cashierVatin;
        // NewCheck — очищает предыдущий чек и задаёт тип операции, систему налогообложения
        connector.NewCheck(CheckType.Sale, TaxSystem.Osn);

        // 0 — банковский платёжный агент; признак на весь чек
        connector.AgentSign = AgentType.BankPaymentAgent;
        connector.VendorDataName = "ООО Ромашка";
        connector.VendorDataPhones = ["+79001234567"];
        connector.VendorDataVatin = "7701234560";
        connector.PayingAgentOperation = "Приём платежей";
        connector.PayingAgentPhone = ["+79001234567"];
        connector.ReceivePaymentsOperatorPhone = ["+79001234567"];
        connector.MoneyTransferOperatorPhone = ["+79001234567"];
        connector.MoneyTransferOperatorName = "ООО Рога и копыта";
        connector.MoneyTransferOperatorAddress = "г. Москва, ул. Ленина, д. 1";
        connector.MoneyTransferOperatorVatin = "7701234560";

        connector.AddPosition("Вода 1л.", 1, 60, 60, TaxRate.None, SignCalculationObject.Goods, SignMethodCalculation.FullPayment, MeasureOfQuantity.Piece);
        connector.Cash = 60;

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
