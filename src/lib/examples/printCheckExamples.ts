import { Cashier, FiscalLine } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";


class PrintCheckExamples {
    async printCheck({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        kkm.NewRequest();

        const line = new FiscalLine();
        line.Name = "Кофе американо";
        line.Quantity = 1;
        line.Price = 150;
        line.Sum = 150;
        line.Tax = "20";
        kkm.Positions.push(line);
        kkm.Payments.Cash = 150;

        await kkm.PrintCheck();
    }
    async printCheckCopy({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        await kkm.PrintCheckCopy();
    }
    async check({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetCheck();
    }

    async checksByShift({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.ShiftNumber = 1;
        await kkm.GetChecksByShift();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    async fiscalSign({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.CheckNumber = 1;
        await kkm.GetFiscalSign();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }
}

const examples = new PrintCheckExamples();

const definitions: ExampleDefinition[] = [
    {
        id: "printCheck",
        group: "Печать чеков",
        title: "Печать чека",
        method: "POST",
        run: (sample) => examples.printCheck(sample),
    },
    {
        id: "printCheckCopy",
        group: "Печать чеков",
        title: "Копия чека",
        method: "POST",
        run: (sample) => examples.printCheckCopy(sample),
    },
    {
        id: "check",
        group: "Печать чеков",
        title: "Чек по id",
        needDocumentId: true,
        method: "GET",
        run: (sample) => examples.check(sample),
    },
    {
        id: "checksByShift",
        group: "Печать чеков",
        title: "Чеки за смену",
        method: "GET",
        run: (sample) => examples.checksByShift(sample),
    },
    {
        id: "fiscalSign",
        group: "Печать чеков",
        title: "Фискальный признак",
        method: "GET",
        run: (sample) => examples.fiscalSign(sample),
    },
];

export default definitions;