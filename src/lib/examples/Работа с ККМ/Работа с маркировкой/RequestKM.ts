import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class RequestKM extends Sample {
    static readonly ClassName = "RequestKM";
    static readonly GroupPath = "Работа с ККМ|Работа с маркировкой";
    static readonly Title = "Проверка КМ";
    static readonly NeedGuid = true;
    static readonly GuidOptional = true;
    static readonly SortOrder = 3;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, markingCode, markingQuantity, measureOfQuantity, fractionalQuantityNumerator, fractionalQuantityDenominator, plannedStatus, notSendToServer, waitForResult } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;

        // Уникальный код запроса (Guid) коннектор генерирует сам
        // он понадобится для ConfirmKM. Заданный в поле Guid не используется.
        connector.NotSendToServer = notSendToServer;
        // Ждать ответ ОИСМ в этом же вызове:
        connector.WaitForResult = waitForResult;
        // КМ в Base64 (как в DataMatrix) для RequestKM:
        connector.MarkingCode = markingCode;
        // Планируемый статус товара (таблица 105 ФФД) при продаже/возврате:
        connector.PlannedStatus = plannedStatus;
        // Количество маркированного товара:
        connector.Quantity = markingQuantity;
        // Единица измерения количества:
        connector.MeasureOfQuantity = measureOfQuantity;
        // Числитель дробного количества (весовой товар):
        connector.FractionalQuantityNumerator = fractionalQuantityNumerator;
        // Знаменатель дробного количества:
        connector.FractionalQuantityDenominator = fractionalQuantityDenominator;
        if (await connector.RequestKM()) {
            console.log(`Связь с ОИСМ: ${connector.IsmConnected}`);
            console.log(`Проверка формата кода: ${connector.FormatChecking}`);
            console.log(`Проверка кода маркировки: ${connector.Checking}`);
            console.log(`Результат проверки: ${connector.CheckingResult}`);
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
