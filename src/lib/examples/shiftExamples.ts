import { Cashier } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";
import { daysAgoIso, todayIso } from "../dates";

const GROUP = "Кассовые смены";

/** Группа "Кассовые смены"*/
class ShiftExamples {
    async openShift({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        await kkm.OpenShift();
    }

    async closeShift({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        await kkm.CloseShift();
    }

    async reportX({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        kkm.Cashier = cashier;
        await kkm.ReportX();
    }

    async reportSettlement({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        kkm.Cashier = cashier;
        await kkm.ReportSettlement();
    }

    async getOpenShift({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetOpenShift();
    }

    async getOpenShiftList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.ShiftsFrom = daysAgoIso(7);
        kkm.ShiftsTo = todayIso();
        await kkm.GetOpenShiftList();
    }

    async getReportSettlement({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetReportSettlement();
    }

    async getReportSettlementList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.ShiftsFrom = daysAgoIso(7);
        kkm.ShiftsTo = todayIso();
        await kkm.GetReportSettlementList();
    }

    async getReportXList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.ShiftsFrom = daysAgoIso(7);
        kkm.ShiftsTo = todayIso();
        await kkm.GetReportXList();
    }

    async overAll({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetOverAll();
    }

    async shiftList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.ShiftsFrom = daysAgoIso(7);
        kkm.ShiftsTo = todayIso();
        await kkm.GetShiftList();
    }

    async totals({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetTotals();
    }
}

const examples = new ShiftExamples();

const definitions: ExampleDefinition[] = [
    { id: "openShift", group: GROUP, title: "Открыть смену", method: "POST", run: (s) => examples.openShift(s) },
    { id: "closeShift", group: GROUP, title: "Закрыть смену", method: "POST", run: (s) => examples.closeShift(s) },
    { id: "reportX", group: GROUP, title: "X-отчёт", method: "POST", run: (s) => examples.reportX(s) },
    { id: "reportSettlement", group: GROUP, title: "Отчёт расчётов", method: "POST", run: (s) => examples.reportSettlement(s) },
    { id: "getOpenShift", group: GROUP, title: "Открытие смены по id", needDocumentId: true, method: "GET", run: (s) => examples.getOpenShift(s) },
    { id: "getOpenShiftList", group: GROUP, title: "Список открытий смен", method: "GET", run: (s) => examples.getOpenShiftList(s) },
    { id: "getReportSettlement", group: GROUP, title: "Отчёт расчётов по id", needDocumentId: true, method: "GET", run: (s) => examples.getReportSettlement(s) },
    { id: "getReportSettlementList", group: GROUP, title: "Список отчётов расчётов", method: "GET", run: (s) => examples.getReportSettlementList(s) },
    { id: "getReportXList", group: GROUP, title: "Список X-отчётов", method: "GET", run: (s) => examples.getReportXList(s) },
    { id: "overAll", group: GROUP, title: "Общие счётчики", method: "GET", run: (s) => examples.overAll(s) },
    { id: "shiftList", group: GROUP, title: "Список смен", method: "GET", run: (s) => examples.shiftList(s) },
    { id: "totals", group: GROUP, title: "Итоги смены", method: "GET", run: (s) => examples.totals(s) },
];

export default definitions;