import { SkkmConnector, CheckTimeZone, CheckType, DeviceClass, ShiftState } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class GetReportXResult extends Sample {
    static readonly ClassName = "GetReportXResult";
    static readonly GroupPath = "Работа с ККМ|Кассовые смены";
    static readonly Title = "Результат X-отчёта";
    static readonly NeedDocumentId = true;
    static readonly SortOrder = 10;

    override async run(): Promise<SkkmConnector> {
        const { connector, documentId } = this;

        // Идентификатор документа X-отчёта:
        connector.DocId = documentId;
        if (await connector.GetReportXResult()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
            console.log(`Тип документа (чека): ${CheckType[connector.TaskType!] ?? ""}`);
            console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
            console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
            console.log(`Номер смены: ${connector.ShiftNumber}`);
            console.log(`Номер чека: ${connector.CheckNumber}`);
            console.log(`Номер чека за смену: ${connector.CheckNumberInShift}`);
            console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
            console.log(`Версия ФФД документа: ${connector.FnFFDVersion}`);
            console.log(`Адрес проведения расчётов: ${connector.FnSaleAddress}`);
            console.log(`Место проведения расчётов: ${connector.FnSaleLocation}`);
            console.log(`Организация: ${connector.OrganizationInfo}`);
            console.log(`ИНН организации: ${connector.FnVatin}`);
            console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
            console.log(`Адрес сайта уполномоченного органа (ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
            console.log(`Наименование провайдера ОФД: ${connector.FnOfdName}`);
            console.log(`ИНН провайдера ОФД: ${connector.FnOfdVatin}`);
            console.log(`ФИО кассира: ${connector.CashierName}`);
            console.log(`Имя устройства: ${connector.DeviceName}`);
            console.log(`Идентификатор рабочего места (терминала): ${connector.TerminalId}`);
            console.log(`Идентификатор пула: ${connector.PoolId}`);
            console.log(`Код результата: ${connector.ResultCode}`);
            console.log(`Описание результата: ${connector.ResultDescription}`);
            console.log(`Признак успешного завершения операции: ${connector.IsProcessed ?? ""}`);
            console.log(`Версия Сервера ККМ: ${connector.ServerVersion}`);
            console.log(`Название модели ККТ: ${connector.DeviceModel}`);
            console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
            console.log(`Версия прошивки: ${connector.DeviceFirmwareVersion}`);
            console.log(`Версия конфигурации прошивки устройства: ${connector.DeviceConfigurationVersion}`);
            console.log(`Версия ФФД ККТ: ${connector.DeviceFfdVersion}`);
            console.log(`Версия ФФД ФН: ${connector.DeviceFnFfdVersion}`);
            console.log(`Тип устройства: ${DeviceClass[connector.DeviceClass!] ?? ""}`);
            console.log(`Часовая зона ККТ: ${CheckTimeZone[connector.DeviceTimeZone!] ?? ""}`);
            console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
            console.log(`Ширина строки чека (в символах): ${connector.DeviceLineLength}`);
            console.log(`Ширина строки чека (в пикселях): ${connector.DeviceLineLengthPixels}`);
            console.log(`Состояние смены: ${ShiftState[connector.ShiftState!] ?? ""}`);
            console.log(`Количество кассовых чеков за смену: ${connector.NumberOfChecks}`);
            console.log(`Количество общее ФД за смену: ${connector.NumberOfDocuments}`);
            console.log(`Срок действия ключей фискального признака в днях: ${connector.ResourcesFn}`);
            console.log(`Номер последнего фискального документа: ${connector.LastCheckNumber}`);
            console.log(`Номер последнего чека за смену: ${connector.ShiftClosingCheckNumber}`);
            console.log(`Дата и время формирования фискального документа: ${connector.DateTime ?? ""}`);
            console.log(`Остаток наличных денежных средств в денежном ящике: ${connector.CashBalance}`);
            console.log(`Срок действия ФН: ${connector.FnValidityDate}`);
            console.log(`Количество чеков и чеков коррекции со всеми признаками расчётов: ${connector.DocumentsCounter}`);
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
