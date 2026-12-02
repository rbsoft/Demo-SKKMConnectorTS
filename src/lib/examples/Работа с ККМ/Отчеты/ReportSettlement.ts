import { SkkmConnector, ShiftState } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class ReportSettlement extends Sample {
    static readonly ClassName = "ReportSettlement";
    static readonly GroupPath = "Работа с ККМ|Отчеты";
    static readonly Title = "Отчёт расчётов";
    static readonly SortOrder = 0;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира :
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        if (await connector.ReportSettlement()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
            console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
            console.log(`Адрес сайта уполномоченного органа(ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
            console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
            console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
            console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
            console.log(`Номер смены: ${connector.ShiftNumber}`);
            console.log(`Количество кассовых чеков за смену: ${connector.NumberOfChecks}`);
            console.log(`Количество общее ФД за смену: ${connector.NumberOfDocuments}`);
            console.log(`Срок действия ключей фискального признака в днях: ${connector.ResourcesFn}`);
            console.log(`Номер последнего фискального документа: ${connector.CheckNumber}`);
            console.log(`Номер последнего чека за смену: ${connector.ShiftClosingCheckNumber}`);
            console.log(`Дата и время формирования фискального документа: ${connector.DateTime ?? ""}`);
            console.log(`Состояние смены: ${ShiftState[connector.ShiftState!] ?? ""}`);
            console.log(`Остаток наличных денежных средств в денежном ящике: ${connector.CashBalance}`);
            console.log(`Срок действия ФН: ${connector.FnValidityDate}`);
            console.log(`Количество непереданных документов: ${connector.BacklogDocumentsCounter}`);
            console.log(`Номер первого непереданного документа: ${connector.BacklogDocumentFirstNumber}`);
            console.log(`Дата и время первого из непереданных документов: ${connector.BacklogDocumentFirstDateTime ?? ""}`);
            console.log(`Критическая ошибка ФН: ${connector.FnWarningsIsCriticalError}`);
            console.log(`Память ФН переполнена: ${connector.FnWarningsIsMemoryOverflow}`);
            console.log(`Требуется срочная замена ФН: ${connector.FnWarningsIsNeedReplacement}`);
            console.log(`Превышено время ожидания ответа от ОФД: ${connector.FnWarningsIsOfdTimeout}`);
            console.log(`Исчерпан ресурс ФН: ${connector.FnWarningsIsResourceExhausted}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
