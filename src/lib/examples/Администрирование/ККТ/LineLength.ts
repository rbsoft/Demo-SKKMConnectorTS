import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class LineLength extends Sample {
    static readonly ClassName = "LineLength";
    static readonly GroupPath = "Администрирование|ККТ";
    static readonly Title = "Ширина строки";
    static readonly SortOrder = 6;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.GetLineLength()) {
            console.log(`Ширина строки в символах: ${connector.DeviceLineLength}`);
            console.log(`Ширина строки в пикселях: ${connector.DeviceLineLengthPixels}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
