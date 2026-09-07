import { Cashier, FiscalLine, Customer, Payments, CheckType, TaxSystem, SignMethodCalculation, SignCalculationObject, MeasureOfQuantity } from "RBSoftSkkm";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

class PrintCheckExamples {
    async printCheck({ kkm, deviceName, cashierName }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "070937320396";
        kkm.Cashier = cashier;
        kkm.NewRequest();

        const line = new FiscalLine();
        line.Name = "Кофе американо";
        line.Quantity = 1;
        line.PriceWithDiscount = 150;
        line.SumWithDiscount = 150;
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

    /** Аналог GetCheckList.cs / GetGetCheckList(). */
    async getCheckList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetCheckList();
    }

    /** Аналог PrintCheckAsync.cs / PostPrintCheckAsync(). */
    async printCheckAsync({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        kkm.NewRequest();
        kkm.PaymentType = CheckType.Sale;
        kkm.TaxVariant = TaxSystem.ЕНВД;
        kkm.Electronically = false;

        const customer = new Customer();
        customer.Info = "ООО 'Рога и Копыта'";
        customer.Vatin = "500100732259";
        customer.Email = "kuznicov@mail.ru";
        kkm.Customer = customer;

        const payments = new Payments();
        payments.Cash = 30;
        payments.ElectronicPayment = 0;
        payments.AdvancePayment = 0;
        payments.Credit = 0;
        payments.CashProvision = 0;
        kkm.Payments = payments;

        const line1 = new FiscalLine();
        line1.Name = "Бутылка с водой 1л.";
        line1.Quantity = 1;
        line1.PriceWithDiscount = 30;
        line1.SumWithDiscount = 30;
        line1.DiscountSum = 0;
        line1.Department = 1;
        line1.Tax = "0";
        line1.TaxSum = 0;
        line1.SignMethodCalculation = SignMethodCalculation.FullPayment;
        line1.SignCalculationObject = SignCalculationObject.Service;
        line1.MeasurementUnit = "0";
        kkm.Positions.push(line1);

        const line2 = new FiscalLine();
        line2.Name = "Бутылка с крышкой (пустая) 4л.";
        line2.Quantity = 1;
        line2.PriceWithDiscount = 30;
        line2.SumWithDiscount = 30;
        line2.DiscountSum = 0;
        line2.Department = 1;
        line2.Tax = "20";
        line2.TaxSum = 5;
        line2.SignMethodCalculation = SignMethodCalculation.FullPayment;
        line2.SignCalculationObject = SignCalculationObject.Goods;
        line2.MeasurementUnit = "11";
        line2.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line2);

        await kkm.PrintCheckAsync();
    }

    /** Аналог PrintCheckCopyById.cs / PostPrintCheckCopyById() — вариант PrintCheckCopy с явным documentId. */
    async printCheckCopyById({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.PrintCheckCopy();
    }
}

const examples = new PrintCheckExamples();

const definitions: ExampleDefinition[] = [
    { id: "printCheck", group: "Работа с ККМ|Печать чеков", title: "Печать чека", method: "POST", run: (sample) => examples.printCheck(sample) },
    { id: "printCheckCopy", group: "Работа с ККМ|Печать чеков", title: "Копия последнего чека", method: "POST", run: (sample) => examples.printCheckCopy(sample) },
    { id: "check", group: "Работа с ККМ|Печать чеков", title: "Чек по id", needDocumentId: true, method: "GET", run: (sample) => examples.check(sample) },
    { id: "checksByShift", group: "Работа с ККМ|Печать чеков", title: "Чеки за смену", method: "GET", run: (sample) => examples.checksByShift(sample) },
    { id: "fiscalSign", group: "Работа с ККМ|Печать чеков", title: "Фискальный признак", method: "GET", run: (sample) => examples.fiscalSign(sample) },
    { id: "getCheckList", group: "Работа с ККМ|Печать чеков", title: "Список чеков за период", method: "GET", run: (sample) => examples.getCheckList(sample) },
    { id: "printCheckAsync", group: "Работа с ККМ|Печать чеков", title: "Асинхронная печать чека", method: "POST", run: (sample) => examples.printCheckAsync(sample) },
    { id: "printCheckCopyById", group: "Работа с ККМ|Печать чеков", title: "Копия чека по идентификатору", needDocumentId: true, method: "POST", run: (sample) => examples.printCheckCopyById(sample) },
];

export default definitions;