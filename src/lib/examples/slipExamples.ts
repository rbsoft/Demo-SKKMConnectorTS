import { Cashier } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

/** Группа "Нефискальные" */
class SlipExamples {
    private readonly text =
        "[center,bold]РБ-Софт: Сервер ККМ\n" +
        "[center]Нефискальный документ\n" +
        "[line]\n" +
        "Обычная строка текста\n" +
        "[QR,center]https://www.rbsoft.ru\n" +
        "[center,small]Спасибо за покупку!";

    private fill({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        kkm.TextForPrint = this.text;
    }

    async printSlip(sample: Sample) {
        this.fill(sample);
        await sample.kkm.PrintSlip();
    }

    async printSlipAsync(sample: Sample) {
        this.fill(sample);
        await sample.kkm.PrintSlipAsync();
    }

    async getSlip({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetSlip();
    }

    async getSlipList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetSlipList();
    }
}

const examples = new SlipExamples();
const GROUP = "Работа с ККМ|Нефискальные чеки";

const definitions: ExampleDefinition[] = [
    { id: "printSlip", group: GROUP, title: "Печать нефискального документа", method: "POST", run: (s) => examples.printSlip(s) },
    { id: "printSlipAsync", group: GROUP, title: "Асинхронная печать нефискального документа", method: "POST", run: (s) => examples.printSlipAsync(s) },
    { id: "getSlip", group: GROUP, title: "Получение нефискального документа", needDocumentId: true, method: "GET", run: (s) => examples.getSlip(s) },
    { id: "getSlipList", group: GROUP, title: "Список нефискальных документов", method: "GET", run: (s) => examples.getSlipList(s) },
];

export default definitions;