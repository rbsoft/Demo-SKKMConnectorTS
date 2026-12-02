import { SkkmConnector, CheckTimeZone, CheckType, DeviceClass } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class OpenCashdrawer extends Sample {
    static readonly ClassName = "OpenCashdrawer";
    static readonly GroupPath = "Работа с ККМ|Денежный ящик";
    static readonly Title = "Открыть ящик";
    static readonly SortOrder = 0;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        if (await connector.OpenCashdrawer()) {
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
            console.log(`Номер денежного ящика: ${connector.DrawerNumber}`);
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
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
