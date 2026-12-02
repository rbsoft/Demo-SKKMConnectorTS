import { SkkmConnector, CheckTimeZone, DeviceClass } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class CloseShift extends Sample {
    static readonly ClassName = "CloseShift";
    static readonly GroupPath = "Работа с ККМ|Кассовые смены";
    static readonly Title = "Закрыть смену";
    static readonly SortOrder = 4;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира:
        connector.CashierVatin = cashierVatin;
        if (await connector.CloseShift()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
            console.log(`Адрес сайта уполномоченного органа(ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
            console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
            console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
            console.log(`Номер смены: ${connector.ShiftNumber}`);
            console.log(`Время на сервере ККМ: ${connector.ServerTime}`);
            console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
            console.log(`Сумма внесений: ${connector.ShiftIncomeSum}`);
            console.log(`Кол-во внесений: ${connector.ShiftIncomeCount}`);
            console.log(`Сумма выемок: ${connector.ShiftOutcomeSum}`);
            console.log(`Кол-во выемок: ${connector.ShiftOutcomeCount}`);
            for (const counter of connector.Counter)
                console.log(`Операция: ${counter.Operation} кол-во: ${counter.Count} сумма: ${counter.Sum} корр. кол-во: ${counter.SalesCorrectionCount} корр. сумма: ${counter.SalesCorrectionSum} наличные: ${counter.Cash} безнал: ${counter.Electronically} аванс: ${counter.Prepaid} кредит: ${counter.Credit} бартер: ${counter.Barter} скидка сумма: ${counter.DiscountSum} скидка кол-во: ${counter.DiscountCount} надбавка сумма: ${counter.AddingSum} надбавка кол-во: ${counter.AddingCount}`);
            console.log(`Версия ФФД: ${connector.DeviceFfdVersion}`);
            console.log(`Версия ФФД ФН: ${connector.DeviceFnFfdVersion}`);
            console.log(`Часовая зона: ${CheckTimeZone[connector.DeviceTimeZone!] ?? ""}`);
            console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
            console.log(`Ширина чековой ленты: ${connector.DeviceLineLength}`);
            console.log(`Ширина чековой ленты в пикселях: ${connector.DeviceLineLengthPixels}`);
            console.log(`Тип устройства: ${DeviceClass[connector.DeviceClass!] ?? ""}`);
            console.log(`Название модели ККТ: ${connector.DeviceModel}`);
            console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
            console.log(`Версия прошивки: ${connector.DeviceFirmwareVersion}`);
            console.log(`Версия конфигурации прошивки устройства: ${connector.DeviceConfigurationVersion}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
