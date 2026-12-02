import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class GetQueueTask extends Sample {
    static readonly ClassName = "GetQueueTask";
    static readonly GroupPath = "Работа с ККМ|Очередь";
    static readonly Title = "Актуальный статус задачи";
    static readonly NeedDocumentId = true;

    override async run(): Promise<SkkmConnector> {
        const { connector, documentId } = this;

        // Идентификатор документа
        connector.DocId = documentId;

        if (await connector.GetQueueTask()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
            for (const report of connector.ReportValues)
                console.log(`${report.Key}: ${report.Value} — ${report.Description}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
