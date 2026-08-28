import { Cashier } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

/** Группа "Нефискальные"*/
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
}

const examples = new SlipExamples();
const GROUP = "Нефискальные";

const definitions: ExampleDefinition[] = [
    {
        id: "printSlip",
        group: GROUP,
        title: "Слип",
        method: "POST",
        run: (s) => examples.printSlip(s),
    },
    {
        id: "printSlipAsync",
        group: GROUP,
        title: "Слип (async)",
        method: "POST",
        run: (s) => examples.printSlipAsync(s),
    },
];

export default definitions;