import { SkkmConnector, ShiftState } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class ShiftStatus extends Sample {
    static readonly ClassName = "ShiftStatus";
    static readonly GroupPath = "Администрирование|ККТ";
    static readonly Title = "Статус смены";
    static readonly SortOrder = 8;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.GetShiftStatus()) {
            console.log(`Номер чека: ${connector.CheckNumber}`);
            console.log(`Номер смены: ${connector.ShiftNumber}`);
            console.log(`Состояние смены: ${ShiftState[connector.ShiftState!] ?? ""}`);
            console.log(`Количество непереданных документов: ${connector.BacklogDocumentsCounter}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
