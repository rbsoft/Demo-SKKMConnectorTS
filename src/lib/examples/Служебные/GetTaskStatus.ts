import { SkkmConnector, CheckType, QueueTaskStatus } from "RBSoftSkkm";
import { Sample } from "../../sample";

export class GetTaskStatus extends Sample {
    static readonly ClassName = "GetTaskStatus";
    static readonly GroupPath = "Служебные";
    static readonly Title = "Статус задания";
    static readonly NeedDocumentId = true;
    static readonly SortOrder = 2;

    override async run(): Promise<SkkmConnector> {
        const { connector, documentId } = this;

        // DocId задания
        connector.DocId = documentId;

        if (await connector.GetTaskStatus()) {
            console.log(`Имя устройства: ${connector.DeviceName}`);
            console.log(`Идентификатор документа: ${connector.DocId}`);
            console.log(`Дата и время постановки задания в обработку: ${connector.DateTime ?? ""}`);
            console.log(`Статус отправки: ${QueueTaskStatus[connector.SentToPrint!] ?? ""}`);
            console.log(`Позиция задания в очереди на момент запроса: ${connector.NumberInQueue}`);
            console.log(`Размер очереди: ${connector.QueueSize}`);
            console.log(`Идентификатор пула: ${connector.PoolId}`);
            console.log(`Номер смены: ${connector.ShiftNumber}`);
            console.log(`Номер чека: ${connector.CheckNumber}`);
            console.log(`Тип чека: ${CheckType[connector.TaskType!] ?? ""}`);
            console.log(`Фискальный признак чека: ${connector.FiscalSign}`);
            console.log(`Название организации: ${connector.OrganizationInfo}`);
            console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
            console.log(`ИНН организации: ${connector.FnVatin}`);
            console.log(`ФИО кассира: ${connector.CashierName}`);
            console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
            console.log(`Фискальный накопитель: ${connector.FnSerialNumber}`);
            console.log(`Адрес сайта уполномоченного органа (ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
            console.log(`Наименование провайдера ОФД: ${connector.FnOfdName}`);
            console.log(`ИНН провайдера ОФД: ${connector.FnOfdVatin}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
