import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class PrintCheckCopyLast extends Sample {
    static readonly ClassName = "PrintCheckCopyLast";
    static readonly GroupPath = "Работа с ККМ|Печать чеков";
    static readonly Title = "Копия последнего чека";
    static readonly SortOrder = 3;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.PrintCheckCopyLast())
            console.log("Копия последнего чека распечатана!");
        else
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);

        return connector;
    }
}
