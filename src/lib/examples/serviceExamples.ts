import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

const GROUP = "Служебные";

/** Группа "Служебные" */
class ServiceExamples {

    async ping({ kkm }: Sample) {
        await kkm.Ping();
    }

    async deviceList({ kkm }: Sample) {
        await kkm.GetDeviceList();
    }

    async connect({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.Connect();
    }

    async status({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetStatus();
    }

    async shiftStatus({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetShiftStatus();
    }

    async lastOperation({ kkm }: Sample) {
        await kkm.GetLastOperation();
    }

    async lineLength({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetLineLength();
    }

    async printForm({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetPrintForm();
    }

    async taskStatus({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetTaskStatus();
    }
}

const examples = new ServiceExamples();

const definitions: ExampleDefinition[] = [
    {
        id: "ping",
        group: GROUP,
        title: "Ping",
        needDevice: false,
        method: "GET",
        run: (s) => examples.ping(s),
    },
    {
        id: "deviceList",
        group: GROUP,
        title: "Список ККМ",
        needDevice: false,
        method: "GET",
        run: (s) => examples.deviceList(s),
    },
    {
        id: "connect",
        group: GROUP,
        title: "Подключить ККМ",
        method: "GET",
        run: (s) => examples.connect(s),
    },
    {
        id: "status",
        group: GROUP,
        title: "Статус ККМ",
        method: "GET",
        run: (s) => examples.status(s),
    },
    {
        id: "shiftStatus",
        group: GROUP,
        title: "Статус смены",
        method: "GET",
        run: (s) => examples.shiftStatus(s),
    },
    {
        id: "lastOperation",
        group: GROUP,
        title: "Последняя операция",
        needDevice: false,
        method: "GET",
        run: (s) => examples.lastOperation(s),
    },
    {
        id: "lineLength",
        group: GROUP,
        title: "Ширина строки",
        method: "GET",
        run: (s) => examples.lineLength(s),
    },
    {
        id: "printForm",
        group: GROUP,
        title: "Печатная форма",
        needDocumentId: true,
        method: "GET",
        run: (s) => examples.printForm(s),
    },
    {
        id: "taskStatus",
        group: GROUP,
        title: "Статус задачи",
        needDocumentId: true,
        method: "GET",
        run: (s) => examples.taskStatus(s),
    },
];

export default definitions;