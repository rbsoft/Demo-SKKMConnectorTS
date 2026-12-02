import { SkkmConnector, CheckTimeZone, DeviceClass } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class GetKktInfo extends Sample {
    static readonly ClassName = "GetKktInfo";
    static readonly GroupPath = "Администрирование|ККТ";
    static readonly Title = "Информация о ККТ";
    static readonly SortOrder = 2;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;

        // Получаем данные ККТ:
        if (await connector.GetKktInfo()) {
            console.log(`Версия ФФД: ${connector.DeviceFfdVersion}`);
            console.log(`Версия ФФД ФН: ${connector.DeviceFnFfdVersion}`);
            console.log(`Часовая зона: ${CheckTimeZone[connector.DeviceTimeZone!] ?? ""}`);
            console.log(`Фискальный режим: ${connector.DeviceIsFiscal}`);
            console.log(`Ширина чековой ленты: ${connector.DeviceLineLength}`);
            console.log(`Ширина чековой ленты в пикселях: ${connector.DeviceLineLengthPixels}`);
            console.log(`Тип устройства: ${DeviceClass[connector.DeviceClass!] ?? ""}`);
            console.log(`Заводской номер ККТ: ${connector.DeviceSerialNumber}`);
            console.log(`Версия прошивки: ${connector.DeviceFirmwareVersion}`);
            console.log(`Версия конфигурации прошивки устройства: ${connector.DeviceConfigurationVersion}`);
            for (const license of connector.KktLicenses)
                console.log(`Лицензия: ${license.Name ?? ""} №${license.Number} с ${license.ValidFrom} по ${license.ValidUntil} версия ${license.UnitVersion ?? ""} ${license.Description ?? ""} активна: ${license.IsActive}`);
            console.log(`Тип драйвера: ${connector.DriverType}`);
            console.log(`Версия драйвера: ${connector.DriverVendor}`);
            console.log(`Данные поставщика: ${connector.DriverVersion}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
