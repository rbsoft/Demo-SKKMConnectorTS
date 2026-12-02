import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class CloseSessionRegistrationKM extends Sample {
    static readonly ClassName = "CloseSessionRegistrationKM";
    static readonly GroupPath = "Работа с ККМ|Работа с маркировкой";
    static readonly Title = "Закрыть сессию КМ";
    static readonly SortOrder = 2;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.CloseSessionRegistrationKM())
            console.log("Сессия регистрации КМ закрыта");
        else
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);

        return connector;
    }
}
