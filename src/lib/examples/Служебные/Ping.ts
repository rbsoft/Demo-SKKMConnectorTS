import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../sample";

export class Ping extends Sample {
    static readonly ClassName = "Ping";
    static readonly GroupPath = "Служебные";
    static readonly Title = "Проверка доступности сервера";
    static readonly SortOrder = 0;

    override async run(): Promise<SkkmConnector> {
        const { connector } = this;

        if (await connector.Ping()) {
            console.log(`Название продукта: ${connector.Product}`);
            console.log(`Версия Сервера ККМ: ${connector.ServerVersion}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
