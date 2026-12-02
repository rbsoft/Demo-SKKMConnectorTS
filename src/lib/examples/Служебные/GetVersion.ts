import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../sample";

export class GetVersion extends Sample {
    static readonly ClassName = "GetVersion";
    static readonly GroupPath = "Служебные";
    static readonly Title = "Текущая версия сервера";
    static readonly SortOrder = 1;

    override async run(): Promise<SkkmConnector> {
        const { connector } = this;

        if (await connector.GetVersion()) {
            console.log(`Версия Сервера ККМ: ${connector.ServerVersion}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
