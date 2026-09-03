import { Cashier, FiscalizationParameters, FiscalizationReasonCode } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

const GROUP = "Работа с ККМ|Фискализация";

/** Группа "Фискализация" */
class FiscalizationExamples {
    private buildParameters(): FiscalizationParameters {
        const params = new FiscalizationParameters();
        params.RnNumber = "00031415926";
        params.Fn = "0123123123123";
        params.CompanyName = "ООО 'Ромашка'";
        params.Vatin = "7722345678";
        params.SaleAddress = "г.Улан-Удэ, ул.Виноградная, д11А, офис 25";
        params.SaleLocation = "Офис";
        params.TaxationSystems = "0,1,2,4,5";
        params.FfdVersionKkt = "1.2";
        params.FfdVersionFn = "1.2";
        params.IsEncrypted = false;
        params.IsOffline = false;
        params.IsBsoSign = true;
        params.RegistrationLabelCodes = "3.1";
        params.ReasonCode = FiscalizationReasonCode.RequisitesChange;
        params.OfdName = "Тестовый ОФД";
        params.OfdVatin = "1234554321";
        params.FnsUrl = "nalog.ru";
        params.SenderEmail = "ivanov@mail.ru";
        params.IsMarking = true;
        params.IsExcisable = true;
        return params;
    }

    async fiscalization({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        kkm.FiscalizationParameters = this.buildParameters();
        await kkm.Fiscalization();
    }

    async fiscalizationAsync({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        kkm.FiscalizationParameters = this.buildParameters();
        await kkm.FiscalizationAsync();
    }

    async getFiscalization({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetFiscalization();
    }

    async getFiscalizationList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetFiscalizationList();
    }
}

const examples = new FiscalizationExamples();

const definitions: ExampleDefinition[] = [
    { id: "fiscalization", group: GROUP, title: "Фискализация кассы", method: "POST", run: (s) => examples.fiscalization(s) },
    { id: "fiscalizationAsync", group: GROUP, title: "Асинхронная фискализация", method: "POST", run: (s) => examples.fiscalizationAsync(s) },
    { id: "getFiscalization", group: GROUP, title: "Результат фискализации", method: "GET", needDocumentId: true, run: (s) => examples.getFiscalization(s) },
    { id: "getFiscalizationList", group: GROUP, title: "Список фискализаций", method: "GET", run: (s) => examples.getFiscalizationList(s) },
];

export default definitions;