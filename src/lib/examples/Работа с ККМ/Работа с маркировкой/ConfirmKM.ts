import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class ConfirmKM extends Sample {
    static readonly ClassName = "ConfirmKM";
    static readonly GroupPath = "Работа с ККМ|Работа с маркировкой";
    static readonly Title = "Подтвердить КМ";
    static readonly SortOrder = 5;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, guid, confirmationType } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // Guid запроса
        connector.Guid = guid;
        // Тип подтверждения
        connector.ConfirmationType = confirmationType;
        if (await connector.ConfirmKM())
            console.log("КМ подтвержден");
        else
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);

        return connector;
    }
}
