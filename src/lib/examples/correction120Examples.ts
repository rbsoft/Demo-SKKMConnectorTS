import { Cashier, CorrectionData, CorrectionTypes, FiscalLine, Payments, CheckType, TaxSystem } from "RBSoftSkkm";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";
import { todayIso } from "../dates";

/** Группа "Корректировки ФФД 1.2"*/
class Correction120Examples {

    private fillCorrection(sample: Sample, paymentType: number, description: string) {
        const { kkm, deviceName, cashierName } = sample;
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "7722345678";
        kkm.Cashier = cashier;
        kkm.NewRequest();
        kkm.PaymentType = paymentType;
        kkm.TaxVariant = TaxSystem.ОСН;

        const correctionData = new CorrectionData();
        correctionData.Type = CorrectionTypes.Самостоятельно;
        correctionData.Description = description;
        correctionData.Date = todayIso();
        kkm.CorrectionData = correctionData;

        const line = new FiscalLine();
        line.Name = "Товар по коррекции";
        line.Quantity = 1;
        line.PriceWithDiscount = 100;
        line.SumWithDiscount = 100;
        line.Tax = "20";
        kkm.Positions.push(line);

        const payments = new Payments();
        payments.Cash = 100;
        kkm.Payments = payments;
    }

    async getCorrection({ kkm, deviceName, documentId }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DocumentId = documentId;
        await kkm.GetCorrection120();
    }

    async getCorrectionList({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetCorrection120List();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    async printCorrectionSale(sample: Sample) {
        this.fillCorrection(sample, CheckType.CorrectionSale, "Коррекция расчёта");
        await sample.kkm.PrintCheckCorrection120();
        if (!sample.kkm.Ok) throw new Error(sample.kkm.ErrorDescription);
    }

    async printCorrectionSaleAsync(sample: Sample) {
        this.fillCorrection(sample, CheckType.CorrectionSale, "Коррекция расчёта");
        await sample.kkm.PrintCheckCorrection120Async();
        if (!sample.kkm.Ok) throw new Error(sample.kkm.ErrorDescription);
    }

    async printCorrectionPurchase(sample: Sample) {
        this.fillCorrection(sample, CheckType.CorrectionPurchase, "Коррекция расхода");
        await sample.kkm.PrintCheckCorrection120();
        if (!sample.kkm.Ok) throw new Error(sample.kkm.ErrorDescription);
    }

    async printCorrectionSaleReturn(sample: Sample) {
        this.fillCorrection(sample, CheckType.CorrectionSaleReturn, "Коррекция возврата прихода");
        await sample.kkm.PrintCheckCorrection120();
        if (!sample.kkm.Ok) throw new Error(sample.kkm.ErrorDescription);
    }
}

const examples = new Correction120Examples();
const GROUP = "Работа с ККМ|Корректировочные чеки|Корректировки ФФД 1.2";

const definitions: ExampleDefinition[] = [
    {
        id: "getCorrection120",
        group: GROUP,
        title: "Получение чека коррекции 1.2",
        needDocumentId: true,
        method: "GET",
        run: (s) => examples.getCorrection(s),
    },
    {
        id: "getCorrection120List",
        group: GROUP,
        title: "Список чеков коррекции 1.2",
        method: "GET",
        run: (s) => examples.getCorrectionList(s),
    },
    {
        id: "printCorrection120Sale",
        group: GROUP,
        title: "Коррекция прихода 1.2",
        method: "POST",
        run: (s) => examples.printCorrectionSale(s),
    },
    {
        id: "printCorrection120SaleAsync",
        group: GROUP,
        title: "Асинхронная печать коррекции 1.2",
        method: "POST",
        run: (s) => examples.printCorrectionSaleAsync(s),
    },
    {
        id: "printCorrection120Purchase",
        group: GROUP,
        title: "Коррекция расхода 1.2",
        method: "POST",
        run: (s) => examples.printCorrectionPurchase(s),
    },
    {
        id: "printCorrection120SaleReturn",
        group: GROUP,
        title: "Коррекция возврата 1.2",
        method: "POST",
        run: (s) => examples.printCorrectionSaleReturn(s),
    },
];

export default definitions;