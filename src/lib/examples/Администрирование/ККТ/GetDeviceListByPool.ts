import { SkkmConnector, DeviceType } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class GetDeviceListByPool extends Sample {
    static readonly ClassName = "GetDeviceListByPool";
    static readonly GroupPath = "Администрирование|ККТ";
    static readonly Title = "Список ККТ по пулу";
    static readonly SortOrder = 1;

    override async run(): Promise<SkkmConnector> {
        const { connector, pool } = this;

        // Имя пула ККТ на сервере СККМ:
        connector.Pool = pool;
        if (await connector.GetDeviceListByPool()) {
            for (const kkt of connector.DeviceList)
                console.log(`Имя ККТ: ${kkt.DeviceName ?? ""} Драйвер: ${DeviceType[kkt.Driver] ?? kkt.Driver} Статус: ${kkt.DeviceStatusDescription ?? ""}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
