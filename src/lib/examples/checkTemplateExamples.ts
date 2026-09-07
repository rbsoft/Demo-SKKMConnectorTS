import {
    CheckTemplateParameters,
    CheckTemplateDocument,
    Payments,
    FiscalLine,
    CheckType,
    TaxSystem,
    SignMethodCalculation,
    SignCalculationObject,
} from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

const GROUP = "Работа с ККМ|Шаблоны чека";

/** Группа "Шаблоны чека"  */
class CheckTemplateExamples {
    async addCheckTemplate({ kkm }: Sample) {
        kkm.NewRequest();

        const payments = new Payments();
        payments.Cash = 101;
        const document = new CheckTemplateDocument();
        document.PaymentType = CheckType.Sale;
        document.TaxVariant = TaxSystem.ОСН;
        document.Payments = payments;

        const params = new CheckTemplateParameters();
        params.Name = "sale_template_01";
        params.Document = document;
        kkm.CheckTemplateParameters = params;

        const line = new FiscalLine();
        line.Name = "Товар";
        line.Quantity = 1;
        line.PriceWithDiscount = 101;
        line.SumWithDiscount = 101;
        line.Tax = "0";
        line.SignMethodCalculation = SignMethodCalculation.FullPayment;
        line.SignCalculationObject = SignCalculationObject.ТМ;
        kkm.Positions.push(line);

        await kkm.AddCheckTemplate();
    }

    /** Аналог UpdateCheckTemplate.cs / PutUpdateCheckTemplate(). */
    async updateCheckTemplate({ kkm }: Sample) {
        kkm.NewRequest();

        const payments = new Payments();
        payments.Cash = 12;
        const document = new CheckTemplateDocument();
        document.PaymentType = CheckType.Sale;
        document.TaxVariant = TaxSystem.ОСН;
        document.Payments = payments;

        const params = new CheckTemplateParameters();
        params.Name = "sale_template_01";
        params.Document = document;
        kkm.CheckTemplateParameters = params;

        const line = new FiscalLine();
        line.Name = "Товар1";
        line.Quantity = 1;
        line.PriceWithDiscount = 12;
        line.SumWithDiscount = 12;
        line.Tax = "0";
        line.SignMethodCalculation = SignMethodCalculation.FullPayment;
        line.SignCalculationObject = SignCalculationObject.ТМ;
        kkm.Positions.push(line);

        await kkm.UpdateCheckTemplate();
    }

    /** Аналог DeleteCheckTemplate.cs / DeleteDeleteCheckTemplate(). */
    async deleteCheckTemplate({ kkm }: Sample) {
        kkm.TemplateName = "sale_template_01";
        await kkm.DeleteCheckTemplate();
    }

    /** Аналог GetCheckTemplateList.cs / GetGetCheckTemplateList(). */
    async getCheckTemplateList({ kkm }: Sample) {
        await kkm.GetCheckTemplateList();
    }

    /** Аналог GetCheckTemplate.cs / GetGetCheckTemplate(). */
    async getCheckTemplate({ kkm }: Sample) {
        kkm.TemplateName = "piot_test_classic_5.1";
        await kkm.GetCheckTemplate();
    }
}

const examples = new CheckTemplateExamples();

const definitions: ExampleDefinition[] = [
    { id: "addCheckTemplate", group: GROUP, title: "Создание шаблона чека", method: "POST", needDevice: false, run: (s) => examples.addCheckTemplate(s) },
    { id: "updateCheckTemplate", group: GROUP, title: "Изменение шаблона чека", method: "PUT", needDevice: false, run: (s) => examples.updateCheckTemplate(s) },
    { id: "deleteCheckTemplate", group: GROUP, title: "Удаление шаблона чека", method: "DELETE", needDevice: false, run: (s) => examples.deleteCheckTemplate(s) },
    { id: "getCheckTemplateList", group: GROUP, title: "Список шаблонов чека", method: "GET", needDevice: false, run: (s) => examples.getCheckTemplateList(s) },
    { id: "getCheckTemplate", group: GROUP, title: "Получение шаблона чека", method: "GET", needDevice: false, run: (s) => examples.getCheckTemplate(s) },
];

export default definitions;