import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class GetProcessingKMResult extends Sample {
    static readonly ClassName = "GetProcessingKMResult";
    static readonly GroupPath = "Работа с ККМ|Работа с маркировкой";
    static readonly Title = "Результат ОИСМ";
    static readonly SortOrder = 4;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.GetProcessingKMResult()) {
            console.log(`Уникальный идентификатор запроса: ${connector.Guid}`);
            console.log(`Итог проверки кода маркировки в ОИСМ: ${connector.KmResult}`);
            console.log(`Код результата: ${connector.ResultCode}`);
            console.log(`Статус информации о коде маркировки (тег 2109): ${connector.StatusInfo ?? ""}`);
            console.log(`Код обработки запроса (тег 2105): ${connector.HandleCode}`);
            console.log(`Статус получения результата от ОИСМ: ${connector.RequestStatus}`);
            if (connector.CodeMarkInfo != null) {
                console.log(`КИ/КиЗ: ${connector.CodeMarkInfo.Cis}`);
                console.log(`Структура КИ/КиЗ валидна: ${connector.CodeMarkInfo.Valid}`);
                console.log(`Криптопроверка пройдена: ${connector.CodeMarkInfo.Verified}`);
                console.log(`КМ найден: ${connector.CodeMarkInfo.Found}`);
                console.log(`GTIN: ${connector.CodeMarkInfo.Gtin}`);
                console.log(`Товар продан: ${connector.CodeMarkInfo.Sold}`);
                console.log(`КМ заблокирован: ${connector.CodeMarkInfo.IsBlocked}`);
                console.log(`Текст ошибки: ${connector.CodeMarkInfo.Message}`);
            }
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
