import { SkkmConnector, AgentType, CheckType, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

/** Агент и поставщик указаны в реквизитах позиции (не в заголовке чека). */
export class CheckSample13 extends Sample {
    static readonly ClassName = "CheckSample13";
    static readonly GroupPath = "Работа с ККМ|Печать чеков|Примеры чеков";
    static readonly Title = "Агент в позиции";
    static readonly SortOrder = 23;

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
        // Добавляем позицию в чек (агент и поставщик задаются ниже по строке, не в заголовке):
        const line1 = connector.AddPosition("Вода 1л.",
            1,
            65,
            65,
            TaxRate.None, // без НДС
            SignCalculationObject.Goods, // предмет расчёта — товар
            SignMethodCalculation.FullPayment, // полный расчёт
            MeasureOfQuantity.Piece); // штуки
        // Агент в позиции (реквизиты агента по строке, не в заголовке чека):
        line1.SignSubjectCalculationAgent = AgentType.Agent; // признак агента по строке
        line1.PayingAgentOperation = "Приём платежей"; // наименование операции агента
        line1.PayingAgentPhone = ["+79001234567"]; // телефон платёжного агента
        line1.ReceivePaymentsOperatorPhone = ["+79001234567"]; // телефон оператора по приёму платежей
        // Поставщик в позиции
        line1.VendorDataName = "ООО Ромашка"; // наименование поставщика
        line1.VendorDataPhones = ["+79001234567"]; // телефон поставщика
        line1.VendorDataVatin = "7701234560"; // ИНН поставщика
        connector.Cash = 65; // сумма наличными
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
