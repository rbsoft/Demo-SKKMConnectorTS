import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class GetFiscalSign extends Sample {
    static readonly ClassName = "GetFiscalSign";
    static readonly GroupPath = "Работа с ККМ|Печать чеков";
    static readonly Title = "Фискальный признак";
    static readonly SortOrder = 6;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, checkNumber } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // Номер фискального документа (ФД):
        connector.CheckNumber = checkNumber;
        if (await connector.GetFiscalSign()) {
            console.log(`Фискальный признак чека: ${connector.FiscalSign}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
