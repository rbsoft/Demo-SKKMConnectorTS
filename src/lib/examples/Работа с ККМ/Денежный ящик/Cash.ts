import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class Cash extends Sample {
    static readonly ClassName = "Cash";
    static readonly GroupPath = "Работа с ККМ|Денежный ящик";
    static readonly Title = "Остаток в ящике";
    static readonly SortOrder = 1;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.GetCash()) {
            console.log(`Остаток наличных в денежном ящике: ${connector.CashBalance}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
