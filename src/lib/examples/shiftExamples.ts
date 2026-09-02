import { Cashier } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";
import { daysAgoIso, todayIso } from "../dates";

const SHIFT_GROUP = "Работа с ККМ|Кассовые смены";
const REPORTS_GROUP = "Работа с ККМ|Отчеты";

class ShiftExamples {
    async openShift({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "070937320396";
        kkm.Cashier = cashier;
        await kkm.OpenShift();
    }

    async closeShift({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "070937320396";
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

    async shiftList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.ShiftsFrom = daysAgoIso(7);
        kkm.ShiftsTo = todayIso();
        await kkm.GetShiftList();
    }

    async openShiftAsync({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        await kkm.OpenShiftAsync();
    }

    async closeShiftAsync({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        await kkm.CloseShiftAsync();
    }

    async reportXAsync({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        await kkm.ReportXAsync();
    }

    async reportSettlementAsync({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        await kkm.ReportSettlementAsync();
    }

    async getReportZ({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetReportZ();
    }

    async getReportX({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetReportX();
    }
}

const examples = new ShiftExamples();

const definitions: ExampleDefinition[] = [
    { id: "openShift", group: SHIFT_GROUP, title: "Открыть смену", method: "POST", run: (s) => examples.openShift(s) },
    { id: "closeShift", group: SHIFT_GROUP, title: "Закрыть смену", method: "POST", run: (s) => examples.closeShift(s) },
    { id: "reportX", group: SHIFT_GROUP, title: "X-отчёт", method: "POST", run: (s) => examples.reportX(s) },
    { id: "getOpenShift", group: SHIFT_GROUP, title: "Результат открытия смены", needDocumentId: true, method: "GET", run: (s) => examples.getOpenShift(s) },
    { id: "getOpenShiftList", group: SHIFT_GROUP, title: "Список открытий смен", method: "GET", run: (s) => examples.getOpenShiftList(s) },
    { id: "getReportXList", group: SHIFT_GROUP, title: "Список X-отчётов", method: "GET", run: (s) => examples.getReportXList(s) },
    { id: "shiftList", group: SHIFT_GROUP, title: "Список закрытий смен", method: "GET", run: (s) => examples.shiftList(s) },
    { id: "openShiftAsync", group: SHIFT_GROUP, title: "Открыть смену (async)", method: "POST", run: (s) => examples.openShiftAsync(s) },
    { id: "closeShiftAsync", group: SHIFT_GROUP, title: "Асинхронное закрытие смены", method: "POST", run: (s) => examples.closeShiftAsync(s) },
    { id: "reportXAsync", group: SHIFT_GROUP, title: "Асинхронное получение X-отчёта", method: "POST", run: (s) => examples.reportXAsync(s) },
    { id: "getReportZ", group: SHIFT_GROUP, title: "Результат закрытия смены", needDocumentId: true, method: "GET", run: (s) => examples.getReportZ(s) },
    { id: "getReportX", group: SHIFT_GROUP, title: "Результат X-отчёта", needDocumentId: true, method: "GET", run: (s) => examples.getReportX(s) },
    { id: "reportSettlement", group: REPORTS_GROUP, title: "Отчёт расчётов", method: "POST", run: (s) => examples.reportSettlement(s) },
    { id: "reportSettlementAsync", group: REPORTS_GROUP, title: "Асинхронный отчёт о расчётах", method: "POST", run: (s) => examples.reportSettlementAsync(s) },
    { id: "getReportSettlement", group: REPORTS_GROUP, title: "Отчёт расчётов по id", needDocumentId: true, method: "GET", run: (s) => examples.getReportSettlement(s) },
    { id: "getReportSettlementList", group: REPORTS_GROUP, title: "Список отчётов расчётов", method: "GET", run: (s) => examples.getReportSettlementList(s) },
];

export default definitions;