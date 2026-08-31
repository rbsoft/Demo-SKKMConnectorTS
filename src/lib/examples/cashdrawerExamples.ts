import { Cashier } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

/** Группа "Денежный ящик"  */
class CashdrawerExamples {
    async cash({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetCash();
    }

    async cashIn({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        kkm.Cashier = cashier;
        kkm.CashAmount = 1000;
        await kkm.CashIn();
    }

    async cashOut({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        kkm.CashAmount = 500;
        await kkm.CashOut();
    }

    async openCashdrawer({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        await kkm.OpenCashdrawer();
    }

    async getCashIn({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetCashIn();
    }

    async getCashOut({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetCashOut();
    }

    async getCashInList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetCashInList();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    async cashInAsync({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        kkm.CashAmount = 1000;
        await kkm.CashInAsync();
    }

    async cashOutAsync({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        kkm.CashAmount = 500;
        await kkm.CashOutAsync();
    }
}

const examples = new CashdrawerExamples();
const GROUP = "Работа с ККМ|Денежный ящик";

const definitions: ExampleDefinition[] = [
    { id: "cash", group: GROUP, title: "Остаток в ящике", method: "GET", run: (s) => examples.cash(s) },
    { id: "cashIn", group: GROUP, title: "Внесение", method: "POST", run: (s) => examples.cashIn(s) },
    { id: "cashOut", group: GROUP, title: "Выемка", method: "POST", run: (s) => examples.cashOut(s) },
    { id: "openCashdrawer", group: GROUP, title: "Открыть ящик", method: "POST", run: (s) => examples.openCashdrawer(s) },
    { id: "getCashIn", group: GROUP, title: "Внесение по id", needDocumentId: true, method: "GET", run: (s) => examples.getCashIn(s) },
    { id: "getCashOut", group: GROUP, title: "Выемка по id", needDocumentId: true, method: "GET", run: (s) => examples.getCashOut(s) },
    { id: "getCashInList", group: GROUP, title: "Список внесений", method: "GET", run: (s) => examples.getCashInList(s) },
    { id: "cashInAsync", group: GROUP, title: "Асинхронное внесение наличных", method: "POST", run: (s) => examples.cashInAsync(s) },
    { id: "cashOutAsync", group: GROUP, title: "Асинхронная выемка наличных", method: "POST", run: (s) => examples.cashOutAsync(s) },
];

export default definitions;