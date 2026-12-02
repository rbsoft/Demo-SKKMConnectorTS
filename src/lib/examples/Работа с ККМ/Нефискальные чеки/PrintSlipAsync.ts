import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class PrintSlipAsync extends Sample {
    static readonly ClassName = "PrintSlipAsync";
    static readonly GroupPath = "Работа с ККМ|Нефискальные чеки";
    static readonly Title = "Асинхронная печать нефискального документа";
    static readonly SortOrder = 1;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;

        // Текст слипа целиком — строки нефискальной ленты с разметкой [center], [bold], [QR], [line]:
        connector.Text =
            "[center,bold]РБ-Софт: Сервер ККМ\n" +
            "[center]Нефискальный документ\n" +
            "[line]\n" +
            "Обычная строка текста\n" +
            "[QR,center]https://www.rbsoft.ru\n" +
            "[center,small]Спасибо за покупку!";
        if (await connector.PrintSlipAsync()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
