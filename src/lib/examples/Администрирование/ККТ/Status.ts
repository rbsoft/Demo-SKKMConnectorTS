import { SkkmConnector, LicenseStatus, ShiftState } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class Status extends Sample {
    static readonly ClassName = "Status";
    static readonly GroupPath = "Администрирование|ККТ";
    static readonly Title = "Статус ККМ";
    static readonly SortOrder = 7;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.GetStatus()) {
            console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
            console.log(`Не доступна информационная система маркировки: ${connector.IsIsmDisconnected}`);
            console.log(`Не доступен оператор информационной системы маркировки, оператор фискальных данн: ${connector.IsOfdDisconnected}`);
            console.log(`Находится ли фискальный накопитель в состоянии ошибки: ${connector.IsFnError}`);
            console.log(`Номер чека: ${connector.CheckNumber}`);
            console.log(`Сумма выручки: ${connector.TotalSum}`);
            console.log(`Время открытия кассовой смены: ${connector.OpenShiftDate ?? ""}`);
            console.log(`Смена открыта: ${connector.IsShiftOpened}`);
            console.log(`Смена истекла: ${connector.IsShiftExpired}`);
            console.log(`Код ошибки: ${connector.ErrorCode}`);
            console.log(`Описание ошибки устройства по данным драйвера: ${connector.ErrorCodeDescription}`);
            console.log(`Ширина чековой ленты в символах: ${connector.DeviceLineLength}`);
            console.log(`Статус лицензии Сервера ККМ: ${LicenseStatus[connector.LicenseStatus!] ?? ""}`);
            console.log(`Состояние смены: ${ShiftState[connector.ShiftState!] ?? ""}`);
            console.log(`Сумма наличных в денежном ящике: ${connector.CashBalance}`);
            console.log(`Номер смены: ${connector.ShiftNumber}`);
            console.log(`Присутствует ли фискальный накопитель: ${connector.IsFnPresent}`);
            console.log(`Открыт денежный ящик: ${connector.IsDrawerOpened}`);
            console.log(`Наличие чековой ленты: ${connector.IsCheckPaperPresent}`);
            console.log(`Наличие контрольной ленты: ${connector.IsControlPaperPresent}`);
            console.log(`Критическая ошибка ФН: ${connector.FnWarningsIsCriticalError}`);
            console.log(`Память ФН переполнена: ${connector.FnWarningsIsMemoryOverflow}`);
            console.log(`Исчерпан ресурс ФН: ${connector.FnWarningsIsResourceExhausted}`);
            console.log(`Требуется срочная замена ФН: ${connector.FnWarningsIsNeedReplacement}`);
            console.log(`Превышено время ожидания ответа от ОФД: ${connector.FnWarningsIsOfdTimeout}`);
            console.log(`Время получения данных, время на Сервере ККМ: ${connector.ServerTime}`);
            console.log(`Время в часах устройства: ${connector.DeviceTime}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
