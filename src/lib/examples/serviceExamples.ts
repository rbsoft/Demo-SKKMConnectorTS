import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

const GROUP = "Служебные";

class ServiceExamples {
    async ping({ kkm }: Sample) {
        await kkm.Ping();
    }

    async getVersion({ kkm }: Sample) {
        await kkm.GetVersion();
    }

    async taskStatus({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetTaskStatus();
    }

    async printForm({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetPrintForm();
    }
}

const examples = new ServiceExamples();

const definitions: ExampleDefinition[] = [
    { id: "ping", group: GROUP, title: "Проверка доступности сервера", needDevice: false, method: "GET", run: (s) => examples.ping(s) },
    { id: "getVersion", group: GROUP, title: "Текущая версия сервера", needDevice: false, method: "GET", run: (s) => examples.getVersion(s) },
    { id: "taskStatus", group: GROUP, title: "Статус задания", needDocumentId: true, method: "GET", run: (s) => examples.taskStatus(s) },
    { id: "printForm", group: GROUP, title: "Печатная форма чека", needDocumentId: true, method: "GET", run: (s) => examples.printForm(s) },
];

export default definitions;