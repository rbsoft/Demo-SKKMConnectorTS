import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

/** Группа "Маркировка"*/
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
        kkm.PlannedStatus = 1;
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
        kkm.ConfirmationType = 0;
        await kkm.ConfirmKM();
    }
}

const examples = new MarkingExamples();
const GROUP = "Маркировка";

const definitions: ExampleDefinition[] = [
    {
        id: "openSessionKm",
        group: GROUP,
        title: "Открыть сессию КМ",
        method: "POST",
        run: (s) => examples.openSession(s),
    },
    {
        id: "closeSessionKm",
        group: GROUP,
        title: "Закрыть сессию КМ",
        method: "POST",
        run: (s) => examples.closeSession(s),
    },
    {
        id: "requestKm",
        group: GROUP,
        title: "Проверка КМ",
        method: "POST",
        run: (s) => examples.requestKm(s),
    },
    {
        id: "processingKmResult",
        group: GROUP,
        title: "Результат ОИСМ",
        method: "GET",
        run: (s) => examples.processingResult(s),
    },
    {
        id: "confirmKm",
        group: GROUP,
        title: "Подтвердить КМ",
        method: "POST",
        run: (s) => examples.confirmKm(s),
    },
];

export default definitions;