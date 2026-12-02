import { SkkmConnector, DeviceType } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class DeviceList extends Sample {
    static readonly ClassName = "DeviceList";
    static readonly GroupPath = "Администрирование|ККТ";
    static readonly Title = "Список ККМ";
    static readonly SortOrder = 0;

    override async run(): Promise<SkkmConnector> {
        const { connector } = this;

        if (await connector.GetDeviceList()) {
            for (const kkt of connector.DeviceList)
                console.log(`Имя ККТ: ${kkt.DeviceName ?? ""} Драйвер: ${DeviceType[kkt.Driver] ?? kkt.Driver} Статус: ${kkt.DeviceStatusDescription ?? ""}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
