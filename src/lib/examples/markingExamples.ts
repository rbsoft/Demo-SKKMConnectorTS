import { KmConfirmationType, MarkingPlannedStatus } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

/** Группа "Маркировка" */
class MarkingExamples {
    async openSession({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.OpenSessionRegistrationKM();
    }

    async closeSession({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.CloseSessionRegistrationKM();
    }

    async requestKm({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.MarkingCode = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        kkm.PlannedStatus = MarkingPlannedStatus.Sold;
        kkm.MarkingQuantity = 1;
        kkm.WaitForResult = true;
        await kkm.RequestKM();
    }

    async processingResult({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetProcessingKMResult();
    }

    async confirmKm({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.RequestKmGuid = "guid-из-проверки-КМ";
        kkm.ConfirmationType = KmConfirmationType.Included;
        await kkm.ConfirmKM();
    }

    async verifyMarking({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.MarkingCodes = ["0104670540176099215'W9Um93dGVz"];
        await kkm.VerifyMarking();
    }

    async verifyMarkingTsPiot({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.MarkingCodes = ["MDEwNDY3MDU0MDE3NjA5OTIxNSdXOVVtHTkzZEdWeg=="];
        await kkm.VerifyMarkingTsPiot();
    }

    async verifyMarkingLmcz({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.MarkingCodes = ["MDEwNDY3MDU0MDE3NjA5OTIxNSdXOVVtHTkzZEdWeg=="];
        await kkm.VerifyMarkingLmcz();
    }
}

const examples = new MarkingExamples();
const GROUP = "Работа с ККМ|Работа с маркировкой";

const definitions: ExampleDefinition[] = [
    { id: "openSessionKm", group: GROUP, title: "Открыть сессию КМ", method: "POST", run: (s) => examples.openSession(s) },
    { id: "closeSessionKm", group: GROUP, title: "Закрыть сессию КМ", method: "POST", run: (s) => examples.closeSession(s) },
    { id: "requestKm", group: GROUP, title: "Проверка КМ", method: "POST", run: (s) => examples.requestKm(s) },
    { id: "processingKmResult", group: GROUP, title: "Результат ОИСМ", method: "GET", run: (s) => examples.processingResult(s) },
    { id: "confirmKm", group: GROUP, title: "Подтвердить КМ", method: "POST", run: (s) => examples.confirmKm(s) },
    { id: "verifyMarking", group: GROUP, title: "Проверка КМ (verify)", method: "POST", run: (s) => examples.verifyMarking(s) },
    { id: "verifyMarkingTsPiot", group: GROUP, title: "Проверка КМ через ТС ПИоТ", method: "POST", run: (s) => examples.verifyMarkingTsPiot(s) },
    { id: "verifyMarkingLmcz", group: GROUP, title: "Проверка КМ через ЛМ ЧЗ", method: "POST", run: (s) => examples.verifyMarkingLmcz(s) },
];

export default definitions;