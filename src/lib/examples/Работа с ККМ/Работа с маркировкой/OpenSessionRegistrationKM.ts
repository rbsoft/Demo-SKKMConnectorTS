import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class OpenSessionRegistrationKM extends Sample {
    static readonly ClassName = "OpenSessionRegistrationKM";
    static readonly GroupPath = "Работа с ККМ|Работа с маркировкой";
    static readonly Title = "Открыть сессию КМ";
    static readonly SortOrder = 1;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.OpenSessionRegistrationKM())
            console.log("Сессия регистрации КМ открыта");
        else
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);

        return connector;
    }
}
