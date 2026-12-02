import { SkkmConnector, CheckTimeZone, CheckType, CorrectionTypes, DeviceClass, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

export class GetCorrection105 extends Sample {
    static readonly ClassName = "GetCorrection105";
    static readonly GroupPath = "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.0.5";
    static readonly Title = "Получение чека коррекции 1.0.5";
    static readonly NeedDocumentId = true;

    override async run(): Promise<SkkmConnector> {
        const { connector, documentId } = this;

        // DocId чека коррекции:
        connector.DocId = documentId;
        if (await connector.GetCorrection105()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
            console.log(`Тип документа (чека): ${CheckType[connector.TaskType!] ?? ""}`);
            console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
            console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
            console.log(`Номер смены: ${connector.ShiftNumber}`);
            console.log(`Номер чека: ${connector.CheckNumber}`);
            console.log(`Номер чека за смену: ${connector.CheckNumberInShift}`);
            console.log(`Фискальный признак чека: ${connector.FiscalSign}`);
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
            console.log(`ИНН кассира: ${connector.CashierVatin}`);
            console.log(`Имя устройства: ${connector.DeviceName}`);
            console.log(`Идентификатор рабочего места (терминала): ${connector.TerminalId}`);
            console.log(`Идентификатор пула: ${connector.PoolId}`);
            console.log(`Код результата: ${connector.ResultCode}`);
            console.log(`Описание результата: ${connector.ResultDescription}`);
            console.log(`Признак успешного завершения операции: ${connector.IsProcessed ?? ""}`);
            console.log(`Версия Сервера ККМ: ${connector.ServerVersion}`);
            console.log(`Признак электронного чека (без печати на бумаге): ${connector.IsElectronically}`);
            console.log(`Система налогообложения: ${TaxSystem[connector.TaxVariant]}`);
            console.log(`Сумма оплаты наличными: ${connector.Cash}`);
            console.log(`Сумма оплаты безналичными: ${connector.ElectronicPayment}`);
            console.log(`Сумма оплаты авансом: ${connector.AdvancePayment}`);
            console.log(`Сумма оплаты в кредит: ${connector.Credit}`);
            console.log(`Сумма оплаты встречным предоставлением: ${connector.CashProvision}`);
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
            console.log(`Тип корректировки: ${CorrectionTypes[connector.CorrectionDataType!] ?? ""}`);
            console.log(`Описание (основание) коррекции: ${connector.CorrectionDataDescription}`);
            console.log(`Дата совершения корректируемого расчёта: ${connector.CorrectionDataDate ?? ""}`);
            console.log(`Номер предписания налогового органа: ${connector.CorrectionDataNumber}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
