import { CheckType } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";
import { daysAgoIso, todayIso } from "../dates";

const GROUP = "Работа с ККМ|Операции";

/**Группа "Операции" */
class OperationExamples {
    async getOperationLast({ kkm }: Sample) {
        kkm.PaymentType = CheckType.Sale;
        kkm.IsProcessed = true;
        await kkm.GetOperationLast();
    }

    async getOperation({ kkm, documentId }: Sample) {
        kkm.DocumentId = documentId;
        await kkm.GetOperation();
    }

    async getOperationHistory({ kkm, documentId }: Sample) {
        kkm.DocumentId = documentId;
        await kkm.GetOperationHistory();
    }

    async getOperationTlv({ kkm, documentId }: Sample) {
        kkm.DocumentId = documentId;
        await kkm.GetOperationTlv();
    }

    async getOperationKm({ kkm, documentId }: Sample) {
        kkm.DocumentId = documentId;
        await kkm.GetOperationKm();
    }

    async getOperationRelated({ kkm, documentId }: Sample) {
        kkm.DocumentId = documentId;
        await kkm.GetOperationRelated();
    }

    async getOperationList({ kkm }: Sample) {
        kkm.ShiftsFrom = daysAgoIso(7);
        kkm.ShiftsTo = todayIso();
        await kkm.GetOperationList();
    }
}

const examples = new OperationExamples();

const definitions: ExampleDefinition[] = [
    { id: "getOperationLast", group: GROUP, title: "Последняя операция", method: "GET", needDevice: false, run: (s) => examples.getOperationLast(s) },
    { id: "getOperation", group: GROUP, title: "Операция по id", method: "GET", needDevice: false, needDocumentId: true, run: (s) => examples.getOperation(s) },
    { id: "getOperationHistory", group: GROUP, title: "История операции", method: "GET", needDevice: false, needDocumentId: true, run: (s) => examples.getOperationHistory(s) },
    { id: "getOperationTlv", group: GROUP, title: "TLV операции", method: "GET", needDevice: false, needDocumentId: true, run: (s) => examples.getOperationTlv(s) },
    { id: "getOperationKm", group: GROUP, title: "Коды маркировки операции", method: "GET", needDevice: false, needDocumentId: true, run: (s) => examples.getOperationKm(s) },
    { id: "getOperationRelated", group: GROUP, title: "Связанные операции", method: "GET", needDevice: false, needDocumentId: true, run: (s) => examples.getOperationRelated(s) },
    { id: "getOperationList", group: GROUP, title: "Список операций", method: "GET", needDevice: false, run: (s) => examples.getOperationList(s) },
];

export default definitions;