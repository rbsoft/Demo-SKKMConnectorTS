import { Cashier, Customer, FiscalLine, Payments, Agent, Vendor, TextLine, SeparatorLine, BarcodeLine, PictureLine, Marking, FractionalQuantity, Industry, ElectronicPayment, LineStyle, UserAttribute, OperationalAttribute, CheckType, TaxSystem, SignMethodCalculation, SignCalculationObject, MeasureOfQuantity, AgentType, CheckTimeZone, PictureAlignment, ElectronicPaymentMethod } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

const GROUP = "Работа с ККМ|Печать чеков|Примеры чеков";

/**Пример печать чеков" */
class CheckSamples {
    private base(sample: Sample, paymentType: number, taxVariant: number) {
        const { kkm, deviceName, cashierName } = sample;
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = "070937320396";
        kkm.Cashier = cashier;
        kkm.NewRequest();
        kkm.PaymentType = paymentType;
        kkm.TaxVariant = taxVariant;
    }

    private customerRogaIKopyta(): Customer {
        const customer = new Customer();
        customer.Info = "ООО 'Рога и Копыта'";
        customer.Vatin = "500100732259";
        customer.Email = "kuznicov@mail.ru";
        return customer;
    }

    private waterLine(price: number): FiscalLine {
        const line = new FiscalLine();
        line.Name = "Вода 1л.";
        line.Quantity = 1;
        line.PriceWithDiscount = price;
        line.SumWithDiscount = price;
        line.Tax = "none";
        line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment;
        line.SignCalculationObject = SignCalculationObject.Goods;
        line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        return line;
    }

    private agentLine(price: number, agentSign: number): FiscalLine {
        const line = this.waterLine(price);
        line.SignSubjectCalculationAgent = agentSign;
        return line;
    }

    private fakeMarkingCode(index: number): string {
        const raw = `010460000000${String(index).padStart(4, "0")}21S${String(index).padStart(6, "0")}\u001d93TEST`;
        return Buffer.from(raw, "utf-8").toString("base64");
    }


    /** checkSample01: Продажа (базовый чек). */
    async checkSample01(sample: Sample) {
        this.base(sample, 1, 3);
        const { kkm } = sample;
        kkm.Customer = this.customerRogaIKopyta();
        const line = new FiscalLine();
        line.Name = "Бутылка с водой 1л.";
        line.Quantity = 1; line.PriceWithDiscount = 30; line.SumWithDiscount = 30; line.DiscountSum = 0;
        line.Department = 1; line.Tax = "20"; line.TaxSum = 5;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods;
        line.MeasurementUnit = "11"; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 30; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample02: Подакцизный товар. */
    async checkSample02(sample: Sample) {
        this.base(sample, 1, 1);
        const { kkm } = sample;
        kkm.Electronically = true;
        kkm.Customer = this.customerRogaIKopyta();
        const line1 = new FiscalLine();
        line1.Name = "Бутылка с водой 1л."; line1.Quantity = 1; line1.PriceWithDiscount = 10; line1.SumWithDiscount = 10;
        line1.Department = 0; line1.Tax = "20"; line1.TaxSum = 0;
        line1.SignMethodCalculation = SignMethodCalculation.FullPayment; line1.SignCalculationObject = SignCalculationObject.ExcisableGoods; line1.ExciseAmount = 1;
        kkm.Positions.push(line1);
        const line2 = new FiscalLine();
        line2.Name = "Пиво"; line2.Quantity = 3; line2.PriceWithDiscount = 10.5; line2.SumWithDiscount = 31.5;
        line2.Department = 1; line2.Tax = "20"; line2.TaxSum = 0;
        line2.SignMethodCalculation = SignMethodCalculation.FullPayment; line2.SignCalculationObject = SignCalculationObject.ExcisableGoods;
        kkm.Positions.push(line2);
        const payments = new Payments(); payments.Cash = 100.01; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample03: Часовая зона. */
    async checkSample03(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.TimeZone = CheckTimeZone.MskPlus7;
        kkm.Customer = this.customerRogaIKopyta();
        const line = new FiscalLine();
        line.Name = "Бутылка с водой 1л."; line.Quantity = 2; line.PriceWithDiscount = 50; line.SumWithDiscount = 100;
        line.Department = 0; line.Tax = "20"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.Advance; line.SignCalculationObject = SignCalculationObject.Advance; line.MeasurementUnit = "50";
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 50; payments.ElectronicPayment = 90; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample04: Продажа. */
    async checkSample04(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(50));
        const payments = new Payments(); payments.Cash = 50; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample05: Покупка. */
    async checkSample05(sample: Sample) {
        this.base(sample, 3, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(50));
        const payments = new Payments(); payments.Cash = 50; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample06: Возврат Покупки. */
    async checkSample06(sample: Sample) {
        this.base(sample, 4, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(50));
        const payments = new Payments(); payments.Cash = 50; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample07: Сумма предоплатой (зачетом аванса). */
    async checkSample07(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(80));
        const payments = new Payments(); payments.AdvancePayment = 80; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample08: Сумма встречным предоставлением. */
    async checkSample08(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(80));
        const payments = new Payments(); payments.CashProvision = 80; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample09: Сумма постоплатой (в кредит). */
    async checkSample09(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(80));
        const payments = new Payments(); payments.Credit = 80; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample10: Сумма безналичными средствами. */
    async checkSample10(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(80));
        const payments = new Payments(); payments.ElectronicPayment = 80; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample11: Все способы оплаты. */
    async checkSample11(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(100));
        const payments = new Payments();
        payments.Cash = 20; payments.ElectronicPayment = 20; payments.AdvancePayment = 20;
        payments.Credit = 20; payments.CashProvision = 20;
        kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample12: Все ставки НДС. */
    async checkSample12(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const taxes: { name: string; tax: string }[] = [
            { name: "Товар без НДС", tax: "none" }, { name: "Товар НДС 0%", tax: "0" },
            { name: "Товар НДС 5%", tax: "5" }, { name: "Товар НДС 5/105", tax: "5/105" },
            { name: "Товар НДС 7%", tax: "7" }, { name: "Товар НДС 7/107", tax: "7/107" },
            { name: "Товар НДС 10%", tax: "10" }, { name: "Товар НДС 10/110", tax: "10/110" },
            { name: "Товар НДС 18%", tax: "18" }, { name: "Товар НДС 18/118", tax: "18/118" },
            { name: "Товар НДС 20%", tax: "20" }, { name: "Товар НДС 20/120", tax: "20/120" },
            { name: "Товар НДС 22%", tax: "22" }, { name: "Товар НДС 22/122", tax: "22/122" },
        ];
        for (const { name, tax } of taxes) {
            const line = new FiscalLine();
            line.Name = name; line.Quantity = 1; line.PriceWithDiscount = 100; line.SumWithDiscount = 100;
            line.Tax = tax; line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = taxes.length * 100; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample13: Данные агент и поставщика в позиции. */
    async checkSample13(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = this.waterLine(120);
        line.Name = "Вода 1л."; line.SignSubjectCalculationAgent = AgentType.Agent;
        const agent = new Agent();
        agent.PayingAgentOperation = "Приём платежей";
        agent.PayingAgentPhone = ["+79001234567"];
        agent.ReceivePaymentsOperatorPhone = ["+79001234567"];
        line.AgentData = agent;
        const vendor = new Vendor();
        vendor.Name = "ООО Ромашка"; vendor.Phones = ["+79001234567"]; vendor.Vatin = "7701234560";
        line.Vendor = vendor;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 120; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample14: Агент. */
    async checkSample14(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.agentLine(60, 6));
        const payments = new Payments(); payments.Cash = 60; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample15: Комиссионер. */
    async checkSample15(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.agentLine(60, 5));
        const payments = new Payments(); payments.Cash = 60; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample16: Поверенный. */
    async checkSample16(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.agentLine(60, 4));
        const payments = new Payments(); payments.Cash = 60; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample17: Платежный субагент. */
    async checkSample17(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.agentLine(60, 3));
        const payments = new Payments(); payments.Cash = 60; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample18: Платежный агент. */
    async checkSample18(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.agentLine(60, 2));
        const payments = new Payments(); payments.Cash = 60; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample20: Банковский платежный субагент. */
    async checkSample20(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.agentLine(60, 1));
        const payments = new Payments(); payments.Cash = 60; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample21: Банковский платежный агент. */
    async checkSample21(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.agentLine(60, 0));
        const payments = new Payments(); payments.Cash = 60; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample19: Дробное количество маркированного товара. */
    async checkSample19(sample: Sample) {
        this.base(sample, 1, 1);
        const { kkm } = sample;
        kkm.Customer = this.customerRogaIKopyta();
        const line = new FiscalLine();
        line.Name = "Бутылка с водой 1л."; line.Quantity = 1.234; line.PriceWithDiscount = 750; line.SumWithDiscount = 750;
        line.Department = 2; line.Tax = "20"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasurementUnit = "0";
        const marking = new Marking(); marking.GS1M = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        line.GoodCodeData = marking;
        const fractional = new FractionalQuantity(); fractional.Numerator = 1; fractional.Denominator = 208;
        line.FractionalQuantity = fractional;
        kkm.Positions.push(line);
        const payments = new Payments();
        payments.Cash = 750; payments.ElectronicPayment = 0; payments.AdvancePayment = 0;
        payments.Credit = 0; payments.CashProvision = 0;
        kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample22: Данные платёжного агента и поставщика в заголовке. */
    async checkSample22(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.AgentSign = AgentType.PaymentAgent;
        const agent = new Agent();
        agent.PayingAgentOperation = "Приём платежей";
        agent.PayingAgentPhone = ["+79001234567"];
        agent.ReceivePaymentsOperatorPhone = ["+79001234567"];
        kkm.Agent = agent;
        const vendor = new Vendor();
        vendor.Name = "ООО Ромашка"; vendor.Phones = ["+79001234567"]; vendor.Vatin = "7701234560";
        kkm.Vendor = vendor;
        const line = new FiscalLine();
        line.Name = "Услуга"; line.Quantity = 1; line.PriceWithDiscount = 90; line.SumWithDiscount = 90;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Service ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        line.SignSubjectCalculationAgent = AgentType.PaymentAgent;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 90; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample23: ОСН. */
    async checkSample23(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(40));
        const payments = new Payments(); payments.Cash = 40; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample24: ПСН. */
    async checkSample24(sample: Sample) {
        this.base(sample, 1, 5);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(40));
        const payments = new Payments(); payments.Cash = 40; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample25: ЕСН. */
    async checkSample25(sample: Sample) {
        this.base(sample, 1, 4);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(40));
        const payments = new Payments(); payments.Cash = 40; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample26: ЕНВД. */
    async checkSample26(sample: Sample) {
        this.base(sample, 1, 3);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(40));
        const payments = new Payments(); payments.Cash = 40; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample27: УСНД_Р. */
    async checkSample27(sample: Sample) {
        this.base(sample, 1, 2);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(40));
        const payments = new Payments(); payments.Cash = 40; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample28: УСН. */
    async checkSample28(sample: Sample) {
        this.base(sample, 1, 1);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(40));
        const payments = new Payments(); payments.Cash = 40; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

        /** checkSample29: 100 позиций. */
    async checkSample29(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Вода 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Хлеб";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Сок 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.Goods;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        const payments = new Payments();
        payments.Cash = 100;
        kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample30: Позиция с акцизом, страной происхождения, таможенной декларацией и скидкой. */
    async checkSample30(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Сигареты"; line.ProductCode = "2402 20 900 0";
        line.Quantity = 2; line.PriceWithDiscount = 50; line.SumWithDiscount = 90; line.DiscountSum = 10;
        line.Department = 1; line.Tax = "20"; line.TaxSum = 15;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ExcisableGoods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        line.ExciseAmount = 5.5; line.CountryOfOrigin = "643";
        line.CustomsDeclaration = "10009100/220211/0001122"; line.AdditionalAttribute = "Доп. реквизит";
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 90; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample31: Коррекция цены при количестве 7 и сумме 10 рублей. */
    async checkSample31(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 7; line.PriceWithDiscount = 1.43; line.SumWithDiscount = 10.0;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 10.0; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample32: Коррекция цены при количестве 0,001. */
    async checkSample32(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 0.001; line.PriceWithDiscount = 100; line.SumWithDiscount = 0.1;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 0.1; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample33: Коррекция цены с округлением до копейки. */
    async checkSample33(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 1.5; line.PriceWithDiscount = 0.67; line.SumWithDiscount = 1.01;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 1.01; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample34: Коррекция цены. */
    async checkSample34(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 3; line.PriceWithDiscount = 3.33; line.SumWithDiscount = 10.0;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 10.0; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample35: Все признаки предмета расчета. */
    async checkSample35(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const objects: { code: number; name: string }[] = [{ code: 1, name: "Товар" }, { code: 2, name: "Подакцизный товар" }, { code: 3, name: "Работа" }, { code: 4, name: "Услуга" }, { code: 5, name: "Ставка азартной игры" }, { code: 6, name: "Выигрыш азартной игры" }, { code: 7, name: "Лотерейный билет" }, { code: 8, name: "Выигрыш лотереи" }, { code: 9, name: "Предоставление РИД" }, { code: 10, name: "Платёж" }, { code: 11, name: "Агентское вознаграждение" }, { code: 12, name: "Составной предмет расчёта" }, { code: 13, name: "Иной предмет расчёта" }, { code: 14, name: "Имущественное право" }, { code: 15, name: "Внереализационный доход" }, { code: 16, name: "Страховые взносы" }, { code: 17, name: "Торговый сбор" }, { code: 18, name: "Курортный сбор" }, { code: 19, name: "Залог" }, { code: 20, name: "Расход" }, { code: 21, name: "Взносы на ОПС ИП" }, { code: 22, name: "Взносы на ОПС" }, { code: 23, name: "Взносы на ОМС ИП" }, { code: 24, name: "Взносы на ОМС" }, { code: 25, name: "Взносы на ОСС" }, { code: 26, name: "Платёж казино" }, { code: 27, name: "Выдача денежных средств" }, { code: 30, name: "АТНМ" }, { code: 31, name: "АТМ" }, { code: 32, name: "ТНМ" }, { code: 33, name: "ТМ" }];
        for (const { code, name } of objects) {
            const line = new FiscalLine();
            line.Name = name; line.Quantity = 1; line.PriceWithDiscount = 1; line.SumWithDiscount = 1;
            line.Tax = "none"; line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = code; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = objects.length; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample36: Все признаки способа расчета. */
    async checkSample36(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const methods: { code: number; name: string }[] = [
            { code: 1, name: "Предоплата 100%" }, { code: 2, name: "Предоплата" },
            { code: 3, name: "Аванс" }, { code: 4, name: "Полный расчёт" },
            { code: 5, name: "Частичный расчёт" }, { code: 6, name: "Передача в кредит" },
            { code: 7, name: "Оплата кредита" },
        ];
        for (const { code, name } of methods) {
            const line = new FiscalLine();
            line.Name = name; line.Quantity = 1; line.PriceWithDiscount = 10; line.SumWithDiscount = 10;
            line.Tax = "none"; line.TaxSum = 0;
            line.SignMethodCalculation = code; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = methods.length * 10; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample37: Все значения мер количества. */
    async checkSample37(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const measures: { code: number; name: string }[] = [{ code: 0, name: "Вода 1л." }, { code: 10, name: "Сахар 500г." }, { code: 11, name: "Мука 0.5кг." }, { code: 12, name: "Песок 0.5т." }, { code: 20, name: "Ткань 0.5см." }, { code: 21, name: "Ткань 0.5дм." }, { code: 22, name: "Ткань 0.5м." }, { code: 30, name: "Плитка 0.5кв.см" }, { code: 31, name: "Плитка 0.5кв.дм" }, { code: 32, name: "Плитка 0.5кв.м" }, { code: 40, name: "Масло 0.5мл." }, { code: 41, name: "Молоко 0.5л." }, { code: 42, name: "Газ 0.5м3" }, { code: 50, name: "Электроэнергия" }, { code: 51, name: "Тепло" }, { code: 70, name: "Аренда, сутки" }, { code: 71, name: "Аренда, час" }, { code: 72, name: "Аренда, мин." }, { code: 73, name: "Аренда, сек." }, { code: 80, name: "Файл, КБ" }, { code: 81, name: "Файл, МБ" }, { code: 82, name: "Файл, ГБ" }, { code: 83, name: "Файл, ТБ" }, { code: 255, name: "Прочее" }];
        for (const { code, name } of measures) {
            const line = new FiscalLine();
            line.Name = name; line.Quantity = 1; line.PriceWithDiscount = 1; line.SumWithDiscount = 1;
            line.Tax = "none"; line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = code;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = measures.length; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample38: Сведения об оплате безналичными. */
    async checkSample38(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const ep1 = new ElectronicPayment();
        ep1.Amount = 60; ep1.PaymentMethod = ElectronicPaymentMethod.FullPayment; ep1.Identifiers = "RRN=123456789012"; ep1.AdditionalInformation = "Карта *1234";
        kkm.ElectronicPayments.push(ep1);
        const ep2 = new ElectronicPayment();
        ep2.Amount = 40; ep2.PaymentMethod = ElectronicPaymentMethod.FullPayment; ep2.Identifiers = "RRN=987654321000"; ep2.AdditionalInformation = "СБП";
        kkm.ElectronicPayments.push(ep2);
        kkm.Positions.push(this.waterLine(100));
        const payments = new Payments(); payments.ElectronicPayment = 100; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample39: Электронный чек. */
    async checkSample39(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.TimeZone = CheckTimeZone.Msk; kkm.Electronically = true; kkm.OperationOnline = true;
        kkm.SenderEmail = "ivanov@mail.ru"; kkm.SaleAddress = "г. Москва, ул. Ленина, д. 1";
        kkm.SaleLocation = "https://shop.ru"; kkm.AdditionalAttribute = "6702704322";
        kkm.TextBefore = "Текст до товаров"; kkm.TextAfter = "Текст после товаров";
        const customer = new Customer();
        customer.Info = "Иванов И. И."; customer.Vatin = "500100732259"; customer.Email = "ivanov@mail.ru";
        customer.Phone = "+79001234567"; customer.DateOfBirth = "01.01.1990"; customer.Citizenship = "643";
        customer.DocumentTypeCode = "21"; customer.DocumentData = "4509 123456";
        customer.Address = "г. Москва, ул. Ленина, д. 1";
        kkm.Customer = customer;
        const industry = new Industry();
        industry.IdentifierFoiv = "030"; industry.DocumentDate = "21.11.2023"; industry.DocumentNumber = "1944";
        industry.AttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";
        kkm.IndustryAttribute = industry;
        const userAttr = new UserAttribute();
        userAttr.Name = "НомерЗаказа"; userAttr.Value = "42";
        kkm.UserAttribute = userAttr;
        const opAttr = new OperationalAttribute();
        opAttr.DateTime = "03.07.2026"; opAttr.OperationId = 1; opAttr.OperationData = "Оплата по договору";
        kkm.OperationalAttribute = opAttr;
        const line = new FiscalLine();
        line.Name = "Услуга"; line.Quantity = 1; line.PriceWithDiscount = 250; line.SumWithDiscount = 250;
        line.Tax = "20"; line.TaxSum = 41.67;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Service; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 250; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample40: Все виды штрихкода. */
    async checkSample40(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 1; line.PriceWithDiscount = 10; line.SumWithDiscount = 10;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasurementUnit = "шт";
        kkm.Positions.push(line);
        const barcodes: { type: string; code: string }[] = [{ type: "QR", code: "https://shop.ru/check" }, { type: "EAN13", code: "4601234567893" }, { type: "EAN8", code: "96385074" }, { type: "CODE128", code: "ABC-12345" }, { type: "CODE39", code: "CODE39-TEST" }, { type: "CODE93", code: "CODE93" }, { type: "PDF417", code: "pdf417-payload" }, { type: "UPCA", code: "012345678905" }, { type: "UPCE", code: "04252614" }, { type: "ITF", code: "1234567890" }, { type: "CODABAR", code: "A123456A" }, { type: "CODE32", code: "01234567" }];
        for (const { type, code } of barcodes) {
            const barcode = new BarcodeLine();
            barcode.Type = type; barcode.Value = code; barcode.Alignment = "center";
            kkm.Positions.push(barcode);
        }
        const payments = new Payments(); payments.Cash = 10; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample41: Все фискальные и нефискальные данные в одной позиции. */
    async checkSample41(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(33));
        const payments = new Payments(); payments.Cash = 33; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample42: Чек с нефискальными строками. */
    async checkSample42(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;

        const title = new TextLine(); title.Text = "Заголовок чека"; title.Font = "H1"; title.Alignment = "center";
        kkm.Positions.push(title);

        const sep0 = new SeparatorLine(); sep0.lineStyle = LineStyle.Solid; kkm.Positions.push(sep0);

        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 1; line.PriceWithDiscount = 50; line.SumWithDiscount = 50;
        line.Tax = "20"; line.TaxSum = 8.33;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);

        const thanks = new TextLine(); thanks.Text = "Спасибо за покупку"; thanks.Font = "Small"; thanks.Alignment = "center";
        kkm.Positions.push(thanks);

        const qr = new BarcodeLine(); qr.Type = "QR"; qr.Value = "https://shop.ru/loyalty"; qr.Alignment = "center";
        kkm.Positions.push(qr);

        const ean = new BarcodeLine(); ean.Type = "EAN13"; ean.Value = "4601234567890"; ean.Alignment = "left";
        kkm.Positions.push(ean);

        const picture = new PictureLine();
        picture.Value = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
        picture.Alignment = PictureAlignment.Center; picture.Width = 1; picture.Height = 1;
        kkm.Positions.push(picture);

        for (const style of [LineStyle.Bold, LineStyle.Dashed, LineStyle.Dotted, LineStyle.Double]) {
            const sep = new SeparatorLine(); sep.lineStyle = style; kkm.Positions.push(sep);
        }

        const footer = new TextLine(); footer.Text = "https://nalog.gov.ru"; kkm.Positions.push(footer);

        const payments = new Payments(); payments.Cash = 50; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample43: Нулевое количество автоматически заменяется на единицу. */
    async checkSample43(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 0; line.PriceWithDiscount = 100; line.SumWithDiscount = 100;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 100; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample44: Возврат с дополнительным реквизитом. */
    async checkSample44(sample: Sample) {
        this.base(sample, 2, 0);
        const { kkm } = sample;
        kkm.AdditionalAttribute = "1352614355";
        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 1; line.PriceWithDiscount = 101; line.SumWithDiscount = 101;
        line.Tax = "0"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 101; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample45: Штрихкод без указанного типа. */
    async checkSample45(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(10));
        const barcode = new BarcodeLine(); barcode.Type = ""; barcode.Value = "123";
        kkm.Positions.push(barcode);
        const payments = new Payments(); payments.Cash = 10; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample46: Коррекция малой суммы с распределением по нескольким видам оплаты. */
    async checkSample46(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const items: { name: string; qty: number; price: number; sum: number }[] = [
            { name: "Вода 1л.", qty: 3, price: 0.01, sum: 0.04 },
            { name: "Хлеб", qty: 1.7, price: 0.03, sum: 0.05 },
            { name: "Молоко 1л.", qty: 0.333, price: 0.3, sum: 0.1 },
            { name: "Сок 1л.", qty: 11, price: 0.09, sum: 1.0 },
        ];
        for (const { name, qty, price, sum } of items) {
            const line = new FiscalLine();
            line.Name = name; line.Quantity = qty; line.PriceWithDiscount = price; line.SumWithDiscount = sum;
            line.Tax = "none"; line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = 1.19; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample47: Все способы электронной оплаты  */
    async checkSample47(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        for (let method = 0; method <= 6; method++) {
            const ep = new ElectronicPayment();
            ep.Amount = 10; ep.PaymentMethod = method;
            ep.Identifiers = `M=${method}`; ep.AdditionalInformation = `Способ ${method}`;
            kkm.ElectronicPayments.push(ep);
        }
        kkm.Positions.push(this.waterLine(70));
        const payments = new Payments(); payments.ElectronicPayment = 70; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample48: Данные агента в позиции. */
    async checkSample48(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = this.agentLine(90, 6);
        const vendor = new Vendor();
        vendor.Name = "ООО Ромашка"; vendor.Phones = ["+79001234567"]; vendor.Vatin = "7701234560";
        line.Vendor = vendor;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 90; kkm.Payments = payments;
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample49: Подакцизный товар с указанием суммы акциза.. */
    async checkSample49(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Сигареты"; line.Quantity = 1; line.PriceWithDiscount = 200; line.SumWithDiscount = 200;
        line.Tax = "20"; line.TaxSum = 33.33;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ExcisableGoods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        line.ExciseAmount = 48.5;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 200; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample50: Товар со страной происхождения и номером таможенной декларации. */
    async checkSample50(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Товар импортный"; line.Quantity = 1; line.PriceWithDiscount = 100; line.SumWithDiscount = 100;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        line.CountryOfOrigin = "276"; line.CustomsDeclaration = "10009100/140923/0001122";
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 100; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample51: код страны происхождения товара. */
    async checkSample51(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Товар импортный"; line.Quantity = 1; line.PriceWithDiscount = 100; line.SumWithDiscount = 100;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        line.CountryOfOrigin = "276";
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 100; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample52: Позиция c указанием отдела со скидкой. */
    async checkSample52(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 2; line.PriceWithDiscount = 50; line.SumWithDiscount = 90; line.DiscountSum = 10;
        line.Department = 3; line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 90; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample53: Частичная оплата чека. */
    async checkSample53(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Вода 1л."; line.Quantity = 1; line.PriceWithDiscount = 100; line.SumWithDiscount = 100;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.PartialPaymentAndCredit; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 40; payments.Credit = 60; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample54: Сдача наличными при переплате. */
    async checkSample54(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Positions.push(this.waterLine(100));
        const payments = new Payments(); payments.Cash = 150; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample56: 512 некорректный код маркировки - Код маркировки заблокирован по постановлению. */
    async checkSample56(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Сыр"; line.Quantity = 0.353; line.PriceWithDiscount = 200; line.SumWithDiscount = 70.6;
        line.Tax = "10"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; 
        line.MeasurementUnit = "11"; line.MeasureOfQuantity = MeasureOfQuantity.Kilogram;
        const marking = new Marking(); marking.MarkingCode = "MDEwNDYwMjIyMDAwNjU0OTIxNW9wRmNtSx05M2RHVno=";
        line.GoodCodeData = marking;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 70.6; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample57: Цена ниже МРЦ. */
    async checkSample57(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Молоко 1л."; line.Quantity = 1; line.PriceWithDiscount = 80; line.SumWithDiscount = 80;
        line.Tax = "20"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        const marking = new Marking(); marking.MarkingCode = "MDEwNDYyOTMwODg3NzA0NDIxRHprY1l0Mh04MDA1MDkwMDAwHTkzZEdWeg==";
        line.GoodCodeData = marking;
        const fractional = new FractionalQuantity(); fractional.Numerator = 1; fractional.Denominator = 2;
        line.FractionalQuantity = fractional;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 80; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample58: Два одинаковых кода маркировки в двух позициях. */
    async checkSample58(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        for (const [qty, sum] of [[0.2, 60.0], [0.15, 45.0]] as [number, number][]) {
            const line = new FiscalLine();
            line.Name = "Сыр"; line.Quantity = qty; line.PriceWithDiscount = 300; line.SumWithDiscount = sum;
            line.Tax = "10"; line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasurementUnit = "11"; line.MeasureOfQuantity = MeasureOfQuantity.Kilogram;
            const marking = new Marking(); marking.MarkingCode = "MDEwNDYwMjIyMDAwNjU0OTIxNW9wRmNtSx05M2RHVno=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = 105; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample59: Указание отраслевого реквизита. */
    async checkSample59(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Молоко 1л."; line.Quantity = 1; line.PriceWithDiscount = 101; line.SumWithDiscount = 101;
        line.Tax = "0"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        const marking = new Marking(); marking.MarkingCode = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        line.GoodCodeData = marking;
        const industry = new Industry();
        industry.IdentifierFoiv = "030"; industry.DocumentDate = "21.11.2023"; industry.DocumentNumber = "1944";
        industry.AttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";
        line.IndustryAttribute = industry;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 101; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample60: Указание кода маркировки в фискальной строке. */
    async checkSample60(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Молоко 1л."; line.Quantity = 1; line.PriceWithDiscount = 55; line.SumWithDiscount = 55;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        line.MarkingCode = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 55; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

            /** checkSample61: 100 маркированных позиций. */
    async checkSample61(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAwMTIxUzAwMDAwMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAwMjIxUzAwMDAwMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAwMzIxUzAwMDAwMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAwNDIxUzAwMDAwNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAwNTIxUzAwMDAwNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAwNjIxUzAwMDAwNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAwNzIxUzAwMDAwNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAwODIxUzAwMDAwOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAwOTIxUzAwMDAwOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxMDIxUzAwMDAxMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxMTIxUzAwMDAxMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxMjIxUzAwMDAxMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxMzIxUzAwMDAxMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxNDIxUzAwMDAxNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxNTIxUzAwMDAxNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxNjIxUzAwMDAxNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxNzIxUzAwMDAxNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxODIxUzAwMDAxOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAxOTIxUzAwMDAxOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyMDIxUzAwMDAyMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyMTIxUzAwMDAyMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyMjIxUzAwMDAyMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyMzIxUzAwMDAyMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyNDIxUzAwMDAyNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyNTIxUzAwMDAyNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyNjIxUzAwMDAyNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyNzIxUzAwMDAyNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyODIxUzAwMDAyOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAyOTIxUzAwMDAyOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzMDIxUzAwMDAzMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzMTIxUzAwMDAzMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzMjIxUzAwMDAzMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzMzIxUzAwMDAzMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzNDIxUzAwMDAzNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzNTIxUzAwMDAzNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzNjIxUzAwMDAzNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzNzIxUzAwMDAzNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzODIxUzAwMDAzOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDAzOTIxUzAwMDAzOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0MDIxUzAwMDA0MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0MTIxUzAwMDA0MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0MjIxUzAwMDA0Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0MzIxUzAwMDA0Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0NDIxUzAwMDA0NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0NTIxUzAwMDA0NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0NjIxUzAwMDA0Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0NzIxUzAwMDA0Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0ODIxUzAwMDA0OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA0OTIxUzAwMDA0OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1MDIxUzAwMDA1MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1MTIxUzAwMDA1MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1MjIxUzAwMDA1Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1MzIxUzAwMDA1Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1NDIxUzAwMDA1NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1NTIxUzAwMDA1NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1NjIxUzAwMDA1Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1NzIxUzAwMDA1Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1ODIxUzAwMDA1OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA1OTIxUzAwMDA1OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2MDIxUzAwMDA2MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2MTIxUzAwMDA2MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2MjIxUzAwMDA2Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2MzIxUzAwMDA2Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2NDIxUzAwMDA2NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2NTIxUzAwMDA2NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2NjIxUzAwMDA2Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2NzIxUzAwMDA2Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2ODIxUzAwMDA2OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA2OTIxUzAwMDA2OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3MDIxUzAwMDA3MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3MTIxUzAwMDA3MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3MjIxUzAwMDA3Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3MzIxUzAwMDA3Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3NDIxUzAwMDA3NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3NTIxUzAwMDA3NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3NjIxUzAwMDA3Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3NzIxUzAwMDA3Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3ODIxUzAwMDA3OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA3OTIxUzAwMDA3OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4MDIxUzAwMDA4MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4MTIxUzAwMDA4MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4MjIxUzAwMDA4Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4MzIxUzAwMDA4Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4NDIxUzAwMDA4NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4NTIxUzAwMDA4NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4NjIxUzAwMDA4Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4NzIxUzAwMDA4Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4ODIxUzAwMDA4OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA4OTIxUzAwMDA4OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5MDIxUzAwMDA5MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5MTIxUzAwMDA5MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5MjIxUzAwMDA5Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5MzIxUzAwMDA5Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5NDIxUzAwMDA5NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5NTIxUzAwMDA5NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5NjIxUzAwMDA5Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5NzIxUzAwMDA5Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5ODIxUzAwMDA5OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDA5OTIxUzAwMDA5OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDEwMDIxUzAwMDEwMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        const payments = new Payments();
        payments.Cash = 100;
        kkm.Payments = payments;
        await kkm.PrintCheck();
    }

        /** checkSample62: 128 маркированных позиций. */
    async checkSample62(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwMDIxUzAwMDIwMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwMTIxUzAwMDIwMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwMjIxUzAwMDIwMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwMzIxUzAwMDIwMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwNDIxUzAwMDIwNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwNTIxUzAwMDIwNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwNjIxUzAwMDIwNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwNzIxUzAwMDIwNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwODIxUzAwMDIwOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIwOTIxUzAwMDIwOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxMDIxUzAwMDIxMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxMTIxUzAwMDIxMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxMjIxUzAwMDIxMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxMzIxUzAwMDIxMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxNDIxUzAwMDIxNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxNTIxUzAwMDIxNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxNjIxUzAwMDIxNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxNzIxUzAwMDIxNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxODIxUzAwMDIxOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIxOTIxUzAwMDIxOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyMDIxUzAwMDIyMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyMTIxUzAwMDIyMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyMjIxUzAwMDIyMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyMzIxUzAwMDIyMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyNDIxUzAwMDIyNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyNTIxUzAwMDIyNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyNjIxUzAwMDIyNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyNzIxUzAwMDIyNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyODIxUzAwMDIyOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIyOTIxUzAwMDIyOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzMDIxUzAwMDIzMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzMTIxUzAwMDIzMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzMjIxUzAwMDIzMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzMzIxUzAwMDIzMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzNDIxUzAwMDIzNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzNTIxUzAwMDIzNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzNjIxUzAwMDIzNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzNzIxUzAwMDIzNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzODIxUzAwMDIzOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDIzOTIxUzAwMDIzOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0MDIxUzAwMDI0MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0MTIxUzAwMDI0MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0MjIxUzAwMDI0Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0MzIxUzAwMDI0Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0NDIxUzAwMDI0NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0NTIxUzAwMDI0NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0NjIxUzAwMDI0Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0NzIxUzAwMDI0Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0ODIxUzAwMDI0OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI0OTIxUzAwMDI0OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1MDIxUzAwMDI1MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1MTIxUzAwMDI1MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1MjIxUzAwMDI1Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1MzIxUzAwMDI1Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1NDIxUzAwMDI1NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1NTIxUzAwMDI1NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1NjIxUzAwMDI1Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1NzIxUzAwMDI1Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1ODIxUzAwMDI1OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI1OTIxUzAwMDI1OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2MDIxUzAwMDI2MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2MTIxUzAwMDI2MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2MjIxUzAwMDI2Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2MzIxUzAwMDI2Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2NDIxUzAwMDI2NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2NTIxUzAwMDI2NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2NjIxUzAwMDI2Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2NzIxUzAwMDI2Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2ODIxUzAwMDI2OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI2OTIxUzAwMDI2OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3MDIxUzAwMDI3MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3MTIxUzAwMDI3MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3MjIxUzAwMDI3Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3MzIxUzAwMDI3Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3NDIxUzAwMDI3NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3NTIxUzAwMDI3NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3NjIxUzAwMDI3Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3NzIxUzAwMDI3Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3ODIxUzAwMDI3OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI3OTIxUzAwMDI3OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4MDIxUzAwMDI4MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4MTIxUzAwMDI4MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4MjIxUzAwMDI4Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4MzIxUzAwMDI4Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4NDIxUzAwMDI4NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4NTIxUzAwMDI4NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4NjIxUzAwMDI4Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4NzIxUzAwMDI4Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4ODIxUzAwMDI4OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI4OTIxUzAwMDI4OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5MDIxUzAwMDI5MB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5MTIxUzAwMDI5MR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5MjIxUzAwMDI5Mh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5MzIxUzAwMDI5Mx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5NDIxUzAwMDI5NB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5NTIxUzAwMDI5NR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5NjIxUzAwMDI5Nh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5NzIxUzAwMDI5Nx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5ODIxUzAwMDI5OB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDI5OTIxUzAwMDI5OR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwMDIxUzAwMDMwMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwMTIxUzAwMDMwMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwMjIxUzAwMDMwMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwMzIxUzAwMDMwMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwNDIxUzAwMDMwNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwNTIxUzAwMDMwNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwNjIxUzAwMDMwNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwNzIxUzAwMDMwNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwODIxUzAwMDMwOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMwOTIxUzAwMDMwOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxMDIxUzAwMDMxMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxMTIxUzAwMDMxMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxMjIxUzAwMDMxMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxMzIxUzAwMDMxMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxNDIxUzAwMDMxNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxNTIxUzAwMDMxNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxNjIxUzAwMDMxNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxNzIxUzAwMDMxNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxODIxUzAwMDMxOB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMxOTIxUzAwMDMxOR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMyMDIxUzAwMDMyMB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMyMTIxUzAwMDMyMR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMyMjIxUzAwMDMyMh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMyMzIxUzAwMDMyMx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMyNDIxUzAwMDMyNB05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMyNTIxUzAwMDMyNR05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMyNjIxUzAwMDMyNh05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        {
            const line = new FiscalLine();
            line.Name = "Молоко 1л.";
            line.Quantity = 1;
            line.PriceWithDiscount = 1;
            line.SumWithDiscount = 1;
            line.Tax = "none";
            line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment;
            line.SignCalculationObject = SignCalculationObject.ТМ;
            line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking();
            marking.MarkingCode = "MDEwNDYwMDAwMDAwMDMyNzIxUzAwMDMyNx05M1RFU1Q=";
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        const payments = new Payments();
        payments.Cash = 128;
        kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample63: Заполненный goodCodeData. */
    async checkSample63(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Молоко 1л."; line.Quantity = 1; line.PriceWithDiscount = 40; line.SumWithDiscount = 40;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        const marking = new Marking();
        marking.Gtin = "04670540176099"; marking.StampType = "05";
        marking.Stamp = "RU-ABC/1234567890123456"; marking.SerialNumber = "5kX9mP2vQ7nR";
        marking.MarkingCode = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        marking.Barcode = "4670540176099"; marking.EAN13 = "NDY3MDU0MDE3NjA5OQ==";
        marking.GS1M = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        line.GoodCodeData = marking;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 40; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample64: Комплексный чек: заголовочные реквизиты и атрибуты */
    async checkSample64(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.TimeZone = CheckTimeZone.MskPlus5; kkm.Electronically = true; kkm.OperationOnline = true;
        kkm.SenderEmail = "ivanov@mail.ru"; kkm.SaleAddress = "г. Москва, ул. Ленина, д. 1";
        kkm.SaleLocation = "https://shop.ru"; kkm.AdditionalAttribute = "fp-src";
        kkm.TextBefore = "before"; kkm.TextAfter = "after";
        const customer = new Customer();
        customer.Info = "ООО Ромашка"; customer.Vatin = "7701234560";
        customer.Email = "ivanov@mail.ru"; customer.Phone = "+79001234567";
        kkm.Customer = customer;
        const industry = new Industry();
        industry.IdentifierFoiv = "030"; industry.DocumentDate = "21.11.2023"; industry.DocumentNumber = "1944";
        industry.AttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";
        kkm.IndustryAttribute = industry;
        const userAttr = new UserAttribute(); userAttr.Name = "НомерЗаказа"; userAttr.Value = "42";
        kkm.UserAttribute = userAttr;
        const opAttr = new OperationalAttribute();
        opAttr.DateTime = "19.08.2026"; opAttr.OperationId = 42; opAttr.OperationData = "Оплата по договору";
        kkm.OperationalAttribute = opAttr;
        const ep = new ElectronicPayment();
        ep.Amount = 100; ep.PaymentMethod = ElectronicPaymentMethod.FullPayment; ep.Identifiers = "RRN=1"; ep.AdditionalInformation = "Карта *1234";
        kkm.ElectronicPayments.push(ep);

        const title = new TextLine(); title.Text = "Комплексный чек"; title.Font = "Big"; title.Alignment = "center";
        kkm.Positions.push(title);

        const cheese = new FiscalLine();
        cheese.Name = "Сыр"; cheese.Quantity = 0.5; cheese.PriceWithDiscount = 200; cheese.SumWithDiscount = 100;
        cheese.Tax = "10"; cheese.TaxSum = 9.09;
        cheese.SignMethodCalculation = SignMethodCalculation.FullPayment; cheese.SignCalculationObject = SignCalculationObject.ТМ;
        cheese.MeasurementUnit = "11"; cheese.MeasureOfQuantity = MeasureOfQuantity.Kilogram;
        cheese.SignSubjectCalculationAgent = AgentType.Agent;
        const vendor = new Vendor();
        vendor.Name = "ООО Ромашка"; vendor.Phones = ["+79001234567"]; vendor.Vatin = "7701234560";
        cheese.Vendor = vendor;
        const marking = new Marking(); marking.MarkingCode = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        cheese.GoodCodeData = marking;
        const cheeseIndustry = new Industry();
        cheeseIndustry.IdentifierFoiv = "030"; cheeseIndustry.DocumentDate = "21.11.2023";
        cheeseIndustry.DocumentNumber = "1944";
        cheeseIndustry.AttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";
        cheese.IndustryAttribute = cheeseIndustry;
        kkm.Positions.push(cheese);

        const milk1 = new FiscalLine();
        milk1.Name = "Молоко 1л."; milk1.Quantity = 1; milk1.PriceWithDiscount = 80; milk1.SumWithDiscount = 80;
        milk1.Tax = "20"; milk1.TaxSum = 0;
        milk1.SignMethodCalculation = SignMethodCalculation.FullPayment; milk1.SignCalculationObject = SignCalculationObject.ТМ; milk1.MeasureOfQuantity = MeasureOfQuantity.Piece;
        const fractional = new FractionalQuantity(); fractional.Numerator = 1; fractional.Denominator = 4;
        milk1.FractionalQuantity = fractional;
        kkm.Positions.push(milk1);

        const milk2 = new FiscalLine();
        milk2.Name = "Молоко 1л."; milk2.Quantity = 2; milk2.PriceWithDiscount = 15; milk2.SumWithDiscount = 30;
        milk2.Tax = "22"; milk2.TaxSum = 5.41;
        milk2.SignMethodCalculation = SignMethodCalculation.FullPayment; milk2.SignCalculationObject = SignCalculationObject.Goods; milk2.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(milk2);

        const qr = new BarcodeLine(); qr.Type = "QR"; qr.Value = "https://shop.ru"; qr.Alignment = "center";
        kkm.Positions.push(qr);

        const picture = new PictureLine();
        picture.Value = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
        picture.Alignment = PictureAlignment.Right;
        kkm.Positions.push(picture);

        const sep = new SeparatorLine(); sep.lineStyle = LineStyle.Double;
        kkm.Positions.push(sep);

        const payments = new Payments();
        payments.Cash = 50; payments.ElectronicPayment = 100; payments.AdvancePayment = 50;
        payments.Credit = 80; payments.CashProvision = 65;
        kkm.Payments = payments;

        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSample65: GS1M без явного указания MarkingCode. */
    async checkSample65(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Молоко 1л."; line.Quantity = 1; line.PriceWithDiscount = 101; line.SumWithDiscount = 101;
        line.Tax = "0"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        const marking = new Marking(); marking.GS1M = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        line.GoodCodeData = marking;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 101; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample66: Код маркировки передан без кодирования Base64. */
    async checkSample66(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Молоко 1л."; line.Quantity = 1; line.PriceWithDiscount = 101; line.SumWithDiscount = 101;
        line.Tax = "0"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        line.MarkingCode = "0104670540176099215'W9Um\u001d93dGVz";
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 101; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample67: Единица измерения указана без кода меры количества. */
    async checkSample67(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Сыр"; line.Quantity = 0.353; line.PriceWithDiscount = 200; line.SumWithDiscount = 70.6;
        line.Tax = "10"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasurementUnit = "11";
        const marking = new Marking(); marking.MarkingCode = "MDEwNDYwMjIyMDAwNjU0OTIxNW9wRmNtSx05M2RHVno=";
        line.GoodCodeData = marking;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 70.6; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample68: Маркированный товар без указания типа маркировки. */
    async checkSample68(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Молоко 1л."; line.Quantity = 1; line.PriceWithDiscount = 101; line.SumWithDiscount = 101;
        line.Tax = "0"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        const marking = new Marking();
        marking.Gtin = "04670540176099";
        marking.MarkingCode = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        line.GoodCodeData = marking;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 101; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample69: Импортный маркированный подакцизный товар с таможенной декларацией. */
    async checkSample69(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Коньяк 0.5л."; line.Quantity = 1; line.PriceWithDiscount = 2480; line.SumWithDiscount = 2480;
        line.Tax = "20"; line.TaxSum = 413.33;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.АТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        line.ExciseAmount = 185.4; line.CountryOfOrigin = "276";
        line.CustomsDeclaration = "10009100/140923/0001122";
        const marking = new Marking(); marking.MarkingCode = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        line.GoodCodeData = marking;
        kkm.Positions.push(line);
        const payments = new Payments(); payments.Cash = 2480; kkm.Payments = payments;
        await kkm.PrintCheck();
    }
    /** PrintCheckReturn: Печать чека возврата (несколько позиций, разные признаки расчёта). */
    async printCheckReturn({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        kkm.NewRequest();
        kkm.PaymentType = CheckType.SaleReturn;
        kkm.TaxVariant = TaxSystem.УСН;

        const customer = new Customer();
        customer.Info = "ООО 'Рога и Копыта'";
        customer.Email = "kuznicov@mail.ru";
        customer.Vatin = "500100732259";
        kkm.Customer = customer;

        const payments = new Payments();
        payments.Cash = 90;
        kkm.Payments = payments;

        const line1 = new FiscalLine();
        line1.Name = "Бутылка с водой 1л.";
        line1.Quantity = 1;
        line1.MeasurementUnit = "шт";
        line1.PriceWithDiscount = 60;
        line1.SumWithDiscount = 60;
        line1.DiscountSum = 0;
        line1.Department = 1;
        line1.Tax = "20";
        line1.TaxSum = 0;
        line1.SignMethodCalculation = SignMethodCalculation.FullPrepayment;
        line1.SignCalculationObject = SignCalculationObject.Advance;
        kkm.Positions.push(line1);

        const line2 = new FiscalLine();
        line2.Name = "SIMTEK манжета переходная D50х32";
        line2.Quantity = 1;
        line2.MeasurementUnit = "шт";
        line2.PriceWithDiscount = 21.85;
        line2.SumWithDiscount = 21.85;
        line2.DiscountSum = 0;
        line2.Department = 1;
        line2.Tax = "none";
        line2.TaxSum = 0;
        line2.SignMethodCalculation = SignMethodCalculation.FullPrepayment;
        line2.SignCalculationObject = SignCalculationObject.Advance;
        kkm.Positions.push(line2);

        await kkm.PrintCheck();
    }

    /** PrintCheckReturnAdvance: Печать чека возврата аванса. */
    async printCheckReturnAdvance({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        kkm.NewRequest();
        kkm.Electronically = false;
        kkm.PaymentType = CheckType.SaleReturn;
        kkm.TaxVariant = TaxSystem.УСНД_Р;

        const customer = new Customer();
        customer.Info = "ООО 'Рога и Копыта'";
        customer.Vatin = "500100732259";
        customer.Email = "kuznicov@mail.ru";
        kkm.Customer = customer;

        const payments = new Payments();
        payments.AdvancePayment = 10;
        payments.Cash = 0;
        payments.CashProvision = 0;
        payments.Credit = 0;
        payments.ElectronicPayment = 0;
        kkm.Payments = payments;

        const line = new FiscalLine();
        line.Name = "Бутылка с водой 1л.";
        line.Quantity = 1;
        line.PriceWithDiscount = 10;
        line.SumWithDiscount = 10;
        line.DiscountSum = 0;
        line.Department = 2;
        line.Tax = "120";
        line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.Advance;
        line.SignCalculationObject = SignCalculationObject.Advance;
        kkm.Positions.push(line);

        await kkm.PrintCheck();
    }

    /** PrintCheckReturnByFpAsync: Асинхронная печать чека возврата по ФП. */
    async printCheckReturnByFpAsync({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
        kkm.NewRequest();
        kkm.PaymentType = CheckType.SaleReturn;
        kkm.TaxVariant = TaxSystem.ОСН;
        kkm.Electronically = false;
        kkm.AdditionalAttribute = "1775661887";

        const customer = new Customer();
        customer.Info = "ООО 'Рога и Копыта'";
        customer.Email = "kuznicov@mail.ru";
        customer.Vatin = "500100732259";
        kkm.Customer = customer;

        const payments = new Payments();
        payments.Cash = 90;
        payments.ElectronicPayment = 0;
        payments.AdvancePayment = 0;
        payments.Credit = 0;
        payments.CashProvision = 0;
        kkm.Payments = payments;

        const line = new FiscalLine();
        line.Name = "Бутылка с водой 1л.";
        line.Quantity = 1;
        line.PriceWithDiscount = 73.18;
        line.SumWithDiscount = 73.18;
        line.DiscountSum = 0;
        line.Department = 1;
        line.Tax = "20";
        line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment;
        line.SignCalculationObject = SignCalculationObject.Service;
        kkm.Positions.push(line);

        await kkm.PrintCheckAsync();
    }

    /**
     * checkSampleComplex: Комплексный чек — несколько строк товаров разных типов
     * (простой товар, скидка, маркировка, частичное выбытие маркировки,
     * подарочная карта, комиссионный товар) и несколько видов оплаты.
     */
        async checkSampleComplex(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        kkm.Customer = this.customerRogaIKopyta();

        // 1. Простой товар — без скидок, маркировки, агента.
        const simple = new FiscalLine();
        simple.Name = "Батарейка АА, уп. 2шт.";
        simple.Quantity = 2;
        simple.PriceWithDiscount = 50;
        simple.SumWithDiscount = 100;
        simple.Tax = "20";
        simple.SignMethodCalculation = SignMethodCalculation.FullPayment;
        simple.SignCalculationObject = SignCalculationObject.Goods;
        kkm.Positions.push(simple);

        // 2. Строка со скидкой — DiscountSum заполнен, Sum меньше Price*Quantity.
        const discounted = new FiscalLine();
        discounted.Name = "Кофе в зёрнах, 1кг";
        discounted.Quantity = 1;
        discounted.PriceWithDiscount = 800;
        discounted.DiscountSum = 50;
        discounted.SumWithDiscount = 750;
        discounted.Tax = "20";
        discounted.SignMethodCalculation = SignMethodCalculation.FullPayment;
        discounted.SignCalculationObject = SignCalculationObject.Goods;
        kkm.Positions.push(discounted);

        // 3. Строка с маркировкой — MarkingCode + GoodCodeData, признак ТМ (маркированный, не подакцизный).
        const marked = new FiscalLine();
        marked.Name = "Футболка хлопковая, р.M";
        marked.Quantity = 1;
        marked.PriceWithDiscount = 1200;
        marked.SumWithDiscount = 1200;
        marked.Tax = "20";
        marked.SignMethodCalculation = SignMethodCalculation.FullPayment;
        marked.SignCalculationObject = SignCalculationObject.ТМ;
        marked.MeasurementUnit = "0";
        const markingData = new Marking();
        markingData.GS1M = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        marked.GoodCodeData = markingData;
        marked.MarkingCode = markingData.GS1M;
        kkm.Positions.push(marked);

        // 4. Строка с частичным выбытием маркировки — продана часть маркированной
        //    единицы (напр. отрез от рулона), FractionalQuantity = 2 из 50.
        const partial = new FiscalLine();
        partial.Name = "Ткань костюмная (рулон 50м)";
        partial.Quantity = 2;
        partial.PriceWithDiscount = 100;
        partial.SumWithDiscount = 200;
        partial.Tax = "20";
        partial.SignMethodCalculation = SignMethodCalculation.FullPayment;
        partial.SignCalculationObject = SignCalculationObject.ТМ;
        partial.MeasurementUnit = "0";
        const partialMarking = new Marking();
        partialMarking.GS1M = "0104607010350246215Ds>JRjNE!jZ! 93dGVz";
        partial.GoodCodeData = partialMarking;
        partial.MarkingCode = partialMarking.GS1M;
        const fractional = new FractionalQuantity();
        fractional.Numerator = 2;
        fractional.Denominator = 50;
        partial.FractionalQuantity = fractional;
        kkm.Positions.push(partial);

        // 5. Строка с подарочной картой — по 54-ФЗ это аванс (реального товара ещё
        //    нет), а не обычный товар: SignCalculationObject.Advance.
        const giftCard = new FiscalLine();
        giftCard.Name = "Подарочная карта номиналом 1000 руб.";
        giftCard.Quantity = 1;
        giftCard.PriceWithDiscount = 1000;
        giftCard.SumWithDiscount = 1000;
        giftCard.Tax = "20";
        giftCard.SignMethodCalculation = SignMethodCalculation.FullPayment;
        giftCard.SignCalculationObject = SignCalculationObject.Advance;
        kkm.Positions.push(giftCard);

        // 6. Строка с комиссионным товаром — SignSubjectCalculationAgent = Commissioner,
        const commission = new FiscalLine();
        commission.Name = "Часы наручные (комиссионный товар)";
        commission.Quantity = 1;
        commission.PriceWithDiscount = 3500;
        commission.SumWithDiscount = 3500;
        commission.Tax = "20";
        commission.SignMethodCalculation = SignMethodCalculation.FullPayment;
        commission.SignCalculationObject = SignCalculationObject.Goods;
        commission.SignSubjectCalculationAgent = AgentType.Commissioner;
        const consignor = new Vendor();
        consignor.Name = "ИП Сидоров Сидор Сидорович";
        consignor.Vatin = "500100732200";
        consignor.Phones = ["+79001234567"];
        commission.Vendor = consignor;
        kkm.Positions.push(commission);

        const payments = new Payments();
        payments.Cash = 3750;
        payments.ElectronicPayment = 3000;
        kkm.Payments = payments;

        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }

    /** checkSampleUltimate: Комплексный чек: все объекты, НДС, агент, маркировка*/
    async checkSampleUltimate(sample: Sample) {
        const { kkm, deviceName, cashierName, cashierVatin } = sample;
        kkm.DeviceName = deviceName;
        kkm.NewRequest();
        kkm.PaymentType = CheckType.Sale;
        kkm.TaxVariant = TaxSystem.ОСН;
 
        const cashier = new Cashier();
        cashier.Name = cashierName;
        cashier.Vatin = cashierVatin;
        kkm.Cashier = cashier;
 
        const header = new TextLine();
        header.Text = "[center]Комплексный чек: объекты, НДС, агент, маркировка";
        header.Font = "Big";
        header.Alignment = "center";
        kkm.Positions.push(header);
 
        const sep1 = new SeparatorLine();
        sep1.lineStyle = LineStyle.Dotted;
        kkm.Positions.push(sep1);

        const p0a = new FiscalLine();
        p0a.Name = "Товар";
        p0a.Quantity = 2;
        p0a.PriceWithDiscount = 6;
        p0a.SumWithDiscount = 10.0;
        p0a.Tax = "none";
        p0a.TaxSum = 0;
        p0a.SignMethodCalculation = SignMethodCalculation.FullPrepayment;
        p0a.SignCalculationObject = SignCalculationObject.Goods;
        p0a.MeasureOfQuantity = MeasureOfQuantity.Piece;
        p0a.Department = 1;
        p0a.DiscountSum = 2;
        p0a.AdditionalAttribute = "Доп. реквизит товара";
        p0a.ProductCode = "2208 20 290 0";
        const agent0a = new Agent();
        agent0a.PayingAgentOperation = "Приём платежей";
        agent0a.PayingAgentPhone = ["+79001234567"];
        agent0a.ReceivePaymentsOperatorPhone = ["+79001234567"];
        agent0a.MoneyTransferOperatorPhone = ["+79001234567"];
        agent0a.MoneyTransferOperatorName = "ООО Рога и копыта";
        agent0a.MoneyTransferOperatorAddress = "г. Москва, ул. Ленина, д. 1";
        agent0a.MoneyTransferOperatorVatin = "7701234560";
        p0a.AgentData = agent0a;
        const vendor0a = new Vendor();
        vendor0a.Phones = ["+79001234567", "+79007654321"];
        vendor0a.Name = "ООО Ромашка";
        vendor0a.Vatin = "7701234560";
        p0a.Vendor = vendor0a;
        kkm.Positions.push(p0a);
 
        const p0b = new FiscalLine();
        p0b.Name = "Подакцизный товар";
        p0b.Quantity = 1;
        p0b.PriceWithDiscount = 10;
        p0b.SumWithDiscount = 10.0;
        p0b.Tax = "20";
        p0b.TaxSum = 1.67;
        p0b.SignMethodCalculation = SignMethodCalculation.PartialPrepayment;
        p0b.SignCalculationObject = SignCalculationObject.ExcisableGoods;
        p0b.MeasureOfQuantity = MeasureOfQuantity.Piece;
        p0b.SignSubjectCalculationAgent = AgentType.Agent;
        const agent0b = new Agent();
        agent0b.PayingAgentOperation = "Приём платежей";
        agent0b.PayingAgentPhone = ["+79001234567"];
        agent0b.ReceivePaymentsOperatorPhone = ["+79001234567"];
        agent0b.MoneyTransferOperatorPhone = ["+79001234567"];
        agent0b.MoneyTransferOperatorName = "ООО Рога и копыта";
        agent0b.MoneyTransferOperatorAddress = "г. Москва, ул. Ленина, д. 1";
        agent0b.MoneyTransferOperatorVatin = "7701234560";
        p0b.AgentData = agent0b;
        p0b.Department = 2;
        p0b.DiscountSum = 0;
        p0b.ExciseAmount = 5.5;
        p0b.CountryOfOrigin = "643";
        p0b.CustomsDeclaration = "10009100/220211/0001122";
        p0b.ProductCode = "2402 20 900 0";
        p0b.AdditionalAttribute = "Подакциз";
        kkm.Positions.push(p0b);
 
        const p0c = new FiscalLine();
        p0c.Name = "Работа";
        p0c.Quantity = 1;
        p0c.PriceWithDiscount = 10;
        p0c.SumWithDiscount = 10.0;
        p0c.Tax = "5";
        p0c.TaxSum = 0;
        p0c.SignMethodCalculation = SignMethodCalculation.Advance;
        p0c.SignCalculationObject = SignCalculationObject.Work;
        p0c.MeasureOfQuantity = MeasureOfQuantity.Piece;
        p0c.SignSubjectCalculationAgent = AgentType.Agent;
        const vendor0c = new Vendor();
        vendor0c.Phones = ["+79001234567", "+79007654321"];
        vendor0c.Name = "ООО Ромашка";
        vendor0c.Vatin = "7701234560";
        p0c.Vendor = vendor0c;
        kkm.Positions.push(p0c);
 
        const p0d = new FiscalLine();
        p0d.Name = "Услуга";
        p0d.Quantity = 1;
        p0d.PriceWithDiscount = 10;
        p0d.SumWithDiscount = 10.0;
        p0d.Tax = "5/105";
        p0d.TaxSum = 0;
        p0d.SignMethodCalculation = SignMethodCalculation.FullPayment;
        p0d.SignCalculationObject = SignCalculationObject.Service;
        p0d.MeasureOfQuantity = MeasureOfQuantity.Piece;
        p0d.SignSubjectCalculationAgent = AgentType.Agent;
        const agent0d = new Agent();
        agent0d.PayingAgentOperation = "Приём платежей";
        agent0d.PayingAgentPhone = ["+79001234567"];
        agent0d.ReceivePaymentsOperatorPhone = ["+79001234567"];
        agent0d.MoneyTransferOperatorPhone = ["+79001234567"];
        agent0d.MoneyTransferOperatorName = "ООО Рога и копыта";
        agent0d.MoneyTransferOperatorAddress = "г. Москва, ул. Ленина, д. 1";
        agent0d.MoneyTransferOperatorVatin = "7701234560";
        p0d.AgentData = agent0d;
        const vendor0d = new Vendor();
        vendor0d.Phones = ["+79001234567", "+79007654321"];
        vendor0d.Name = "ООО Ромашка";
        vendor0d.Vatin = "7701234560";
        p0d.Vendor = vendor0d;
        kkm.Positions.push(p0d);
 
        const p1 = new FiscalLine();
        p1.Name = "Ставка азартной игры";
        p1.Quantity = 1;
        p1.PriceWithDiscount = 10;
        p1.SumWithDiscount = 10.0;
        p1.Tax = "7";
        p1.TaxSum = 0;
        p1.SignMethodCalculation = 5;
        p1.SignCalculationObject = 5;
        p1.MeasureOfQuantity = 0;
        p1.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p1);
 
        const p2 = new FiscalLine();
        p2.Name = "Выигрыш азартной игры";
        p2.Quantity = 1;
        p2.PriceWithDiscount = 10;
        p2.SumWithDiscount = 10.0;
        p2.Tax = "7/107";
        p2.TaxSum = 0;
        p2.SignMethodCalculation = 6;
        p2.SignCalculationObject = 6;
        p2.MeasureOfQuantity = 0;
        p2.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p2);
 
        const p3 = new FiscalLine();
        p3.Name = "Лотерейный билет";
        p3.Quantity = 1;
        p3.PriceWithDiscount = 10;
        p3.SumWithDiscount = 10.0;
        p3.Tax = "10";
        p3.TaxSum = 0;
        p3.SignMethodCalculation = 7;
        p3.SignCalculationObject = 7;
        p3.MeasureOfQuantity = 0;
        p3.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p3);
 
        const p4 = new FiscalLine();
        p4.Name = "Выигрыш лотереи";
        p4.Quantity = 1;
        p4.PriceWithDiscount = 10;
        p4.SumWithDiscount = 10.0;
        p4.Tax = "10/110";
        p4.TaxSum = 0;
        p4.SignMethodCalculation = 1;
        p4.SignCalculationObject = 8;
        p4.MeasureOfQuantity = 0;
        p4.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p4);
 
        const p5 = new FiscalLine();
        p5.Name = "Предоставление РИД";
        p5.Quantity = 1;
        p5.PriceWithDiscount = 10;
        p5.SumWithDiscount = 10.0;
        p5.Tax = "18";
        p5.TaxSum = 0;
        p5.SignMethodCalculation = 2;
        p5.SignCalculationObject = 9;
        p5.MeasureOfQuantity = 0;
        p5.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p5);
 
        const p6 = new FiscalLine();
        p6.Name = "Платёж";
        p6.Quantity = 1;
        p6.PriceWithDiscount = 10;
        p6.SumWithDiscount = 10.0;
        p6.Tax = "18/118";
        p6.TaxSum = 0;
        p6.SignMethodCalculation = 3;
        p6.SignCalculationObject = 10;
        p6.MeasureOfQuantity = 0;
        p6.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p6);
 
        const p7 = new FiscalLine();
        p7.Name = "Агентское вознаграждение";
        p7.Quantity = 1;
        p7.PriceWithDiscount = 10;
        p7.SumWithDiscount = 10.0;
        p7.Tax = "20";
        p7.TaxSum = 0;
        p7.SignMethodCalculation = 4;
        p7.SignCalculationObject = 11;
        p7.MeasureOfQuantity = 0;
        p7.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p7);
 
        const p8 = new FiscalLine();
        p8.Name = "Составной предмет расчёта";
        p8.Quantity = 1;
        p8.PriceWithDiscount = 10;
        p8.SumWithDiscount = 10.0;
        p8.Tax = "20/120";
        p8.TaxSum = 0;
        p8.SignMethodCalculation = 5;
        p8.SignCalculationObject = 12;
        p8.MeasureOfQuantity = 0;
        p8.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p8);
 
        const p9 = new FiscalLine();
        p9.Name = "Иной предмет расчёта";
        p9.Quantity = 1;
        p9.PriceWithDiscount = 10;
        p9.SumWithDiscount = 10.0;
        p9.Tax = "22";
        p9.TaxSum = 0;
        p9.SignMethodCalculation = 6;
        p9.SignCalculationObject = 13;
        p9.MeasureOfQuantity = 255;
        p9.SignSubjectCalculationAgent = AgentType.Agent;
        p9.MeasurementUnit = "255";
        kkm.Positions.push(p9);
 
        const p10 = new FiscalLine();
        p10.Name = "Имущественное право";
        p10.Quantity = 1;
        p10.PriceWithDiscount = 10;
        p10.SumWithDiscount = 10.0;
        p10.Tax = "22/122";
        p10.TaxSum = 0;
        p10.SignMethodCalculation = 7;
        p10.SignCalculationObject = 14;
        p10.MeasureOfQuantity = 0;
        p10.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p10);
 
        const p11 = new FiscalLine();
        p11.Name = "Внереализационный доход";
        p11.Quantity = 1;
        p11.PriceWithDiscount = 10;
        p11.SumWithDiscount = 10.0;
        p11.Tax = "none";
        p11.TaxSum = 0;
        p11.SignMethodCalculation = 1;
        p11.SignCalculationObject = 15;
        p11.MeasureOfQuantity = 0;
        p11.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p11);
 
        const p12 = new FiscalLine();
        p12.Name = "Страховые взносы";
        p12.Quantity = 1;
        p12.PriceWithDiscount = 10;
        p12.SumWithDiscount = 10.0;
        p12.Tax = "0";
        p12.TaxSum = 0;
        p12.SignMethodCalculation = 2;
        p12.SignCalculationObject = 16;
        p12.MeasureOfQuantity = 0;
        p12.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p12);
 
        const p13 = new FiscalLine();
        p13.Name = "Торговый сбор";
        p13.Quantity = 1;
        p13.PriceWithDiscount = 10;
        p13.SumWithDiscount = 10.0;
        p13.Tax = "5";
        p13.TaxSum = 0;
        p13.SignMethodCalculation = 3;
        p13.SignCalculationObject = 17;
        p13.MeasureOfQuantity = 0;
        p13.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p13);
 
        const p14 = new FiscalLine();
        p14.Name = "Курортный сбор";
        p14.Quantity = 1;
        p14.PriceWithDiscount = 10;
        p14.SumWithDiscount = 10.0;
        p14.Tax = "5/105";
        p14.TaxSum = 0;
        p14.SignMethodCalculation = 4;
        p14.SignCalculationObject = 18;
        p14.MeasureOfQuantity = 0;
        p14.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p14);
 
        const p15 = new FiscalLine();
        p15.Name = "Залог";
        p15.Quantity = 1;
        p15.PriceWithDiscount = 10;
        p15.SumWithDiscount = 10.0;
        p15.Tax = "7";
        p15.TaxSum = 0;
        p15.SignMethodCalculation = 5;
        p15.SignCalculationObject = 19;
        p15.MeasureOfQuantity = 0;
        p15.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p15);
 
        const p16 = new FiscalLine();
        p16.Name = "Расход";
        p16.Quantity = 1;
        p16.PriceWithDiscount = 10;
        p16.SumWithDiscount = 10.0;
        p16.Tax = "7/107";
        p16.TaxSum = 0;
        p16.SignMethodCalculation = 6;
        p16.SignCalculationObject = 20;
        p16.MeasureOfQuantity = 0;
        p16.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p16);
 
        const p17 = new FiscalLine();
        p17.Name = "Взносы на ОПС ИП";
        p17.Quantity = 1;
        p17.PriceWithDiscount = 10;
        p17.SumWithDiscount = 10.0;
        p17.Tax = "10";
        p17.TaxSum = 0;
        p17.SignMethodCalculation = 7;
        p17.SignCalculationObject = 21;
        p17.MeasureOfQuantity = 0;
        p17.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p17);
 
        const p18 = new FiscalLine();
        p18.Name = "Взносы на ОПС";
        p18.Quantity = 1;
        p18.PriceWithDiscount = 10;
        p18.SumWithDiscount = 10.0;
        p18.Tax = "10/110";
        p18.TaxSum = 0;
        p18.SignMethodCalculation = 1;
        p18.SignCalculationObject = 22;
        p18.MeasureOfQuantity = 0;
        p18.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p18);
 
        const p19 = new FiscalLine();
        p19.Name = "Взносы на ОМС ИП";
        p19.Quantity = 1;
        p19.PriceWithDiscount = 10;
        p19.SumWithDiscount = 10.0;
        p19.Tax = "18";
        p19.TaxSum = 0;
        p19.SignMethodCalculation = 2;
        p19.SignCalculationObject = SignCalculationObject.MedicalContributionIp;
        p19.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p19);
 
        const p20 = new FiscalLine();
        p20.Name = "Взносы на ОМС";
        p20.Quantity = 1;
        p20.PriceWithDiscount = 10;
        p20.SumWithDiscount = 10.0;
        p20.Tax = "18/118";
        p20.TaxSum = 0;
        p20.SignMethodCalculation = 3;
        p20.SignCalculationObject = 24;
        p20.MeasureOfQuantity = 0;
        p20.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p20);
 
        const p21 = new FiscalLine();
        p21.Name = "Взносы на ОСС";
        p21.Quantity = 1;
        p21.PriceWithDiscount = 10;
        p21.SumWithDiscount  = 10.0;
        p21.Tax = "20";
        p21.TaxSum = 0;
        p21.SignMethodCalculation = 4;
        p21.SignCalculationObject = 25;
        p21.MeasureOfQuantity = 0;
        p21.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p21);
 
        const p22 = new FiscalLine();
        p22.Name = "Платёж казино";
        p22.Quantity = 1;
        p22.PriceWithDiscount = 10;
        p22.SumWithDiscount = 10.0;
        p22.Tax = "20/120";
        p22.TaxSum = 0;
        p22.SignMethodCalculation = 5;
        p22.SignCalculationObject = 26;
        p22.MeasureOfQuantity = 0;
        p22.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p22);
 
        const p23 = new FiscalLine();
        p23.Name = "Выдача денежных средств";
        p23.Quantity = 1;
        p23.PriceWithDiscount = 10;
        p23.SumWithDiscount = 10.0;
        p23.Tax = "22";
        p23.TaxSum = 0;
        p23.SignMethodCalculation = 6;
        p23.SignCalculationObject = 27;
        p23.MeasureOfQuantity = 0;
        p23.SignSubjectCalculationAgent = AgentType.Agent;
        kkm.Positions.push(p23);

        const pAtnm = new FiscalLine();
        pAtnm.Name = "АТНМ";
        pAtnm.Quantity = 1;
        pAtnm.PriceWithDiscount = 10;
        pAtnm.SumWithDiscount = 10.0;
        pAtnm.Tax = "20";
        pAtnm.TaxSum = 1.67;
        pAtnm.SignMethodCalculation = SignMethodCalculation.FullPayment;
        pAtnm.SignCalculationObject = SignCalculationObject.АТНМ;
        pAtnm.MeasureOfQuantity = MeasureOfQuantity.Piece;
        pAtnm.SignSubjectCalculationAgent = AgentType.Agent;
        pAtnm.ExciseAmount = 12.3;
        pAtnm.CountryOfOrigin = "276";
        pAtnm.CustomsDeclaration = "10009100/140923/0001122";
        pAtnm.ProductCode = "2208 20 290 0";
        kkm.Positions.push(pAtnm);
 
        const pAtm = new FiscalLine();
        pAtm.Name = "АТМ";
        pAtm.Quantity = 1;
        pAtm.PriceWithDiscount = 10;
        pAtm.SumWithDiscount = 10.0;
        pAtm.Tax = "20";
        pAtm.TaxSum = 1.67;
        pAtm.SignMethodCalculation = SignMethodCalculation.FullPayment;
        pAtm.SignCalculationObject = SignCalculationObject.АТМ;
        pAtm.MeasureOfQuantity = MeasureOfQuantity.Piece;
        pAtm.SignSubjectCalculationAgent = AgentType.Agent;
        pAtm.ExciseAmount = 185.4;
        pAtm.CountryOfOrigin = "276";
        pAtm.CustomsDeclaration = "10009100/140923/0001122";
        pAtm.ProductCode = "2208 20 290 0";
        pAtm.AdditionalAttribute = "Импорт АТМ";
        const markingAtm = new Marking();
        markingAtm.MarkingCode = "MDEwNDYwMTkwNzAwMjgwNTIxNUR0RDJReUlCSjVrYR05MUYwMTMdOTJnajR4alVwdzlCZHVLUXZhT3pNYmFyeGhkVFRqWmp1cFR0RkFZOTl0WmhVPQ==";
        markingAtm.Gtin = "04601907002805";
        markingAtm.StampType = "05";
        markingAtm.SerialNumber = "DtD2QyIBJ5ka";
        pAtm.GoodCodeData = markingAtm;
        const industryAtm = new Industry();
        industryAtm.IdentifierFoiv = "030";
        industryAtm.DocumentDate = "21.11.2023";
        industryAtm.DocumentNumber = "1944";
        industryAtm.AttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";
        pAtm.IndustryAttribute = industryAtm;
        kkm.Positions.push(pAtm);
 
        const pTnm = new FiscalLine();
        pTnm.Name = "ТНМ";
        pTnm.Quantity = 1;
        pTnm.PriceWithDiscount = 10;
        pTnm.SumWithDiscount     = 10.0;
        pTnm.Tax = "10";
        pTnm.TaxSum = 0;
        pTnm.SignMethodCalculation = SignMethodCalculation.FullPayment;
        pTnm.SignCalculationObject = SignCalculationObject.ТНМ;
        pTnm.MeasureOfQuantity = MeasureOfQuantity.Piece;
        pTnm.SignSubjectCalculationAgent = AgentType.Agent;
        pTnm.ProductCode = "0402 10 190 0";
        kkm.Positions.push(pTnm);

        const pTm = new FiscalLine();
        pTm.Name = "ТМ";
        pTm.Quantity = 1;
        pTm.PriceWithDiscount = 10;
        pTm.SumWithDiscount = 10.0;
        pTm.Tax = "10";
        pTm.TaxSum = 0.91;
        pTm.SignMethodCalculation = SignMethodCalculation.FullPayment;
        pTm.SignCalculationObject = SignCalculationObject.ТМ;
        pTm.MeasureOfQuantity = MeasureOfQuantity.Piece;
        pTm.SignSubjectCalculationAgent = AgentType.Agent;
        const fractionTm = new FractionalQuantity();
        fractionTm.Numerator = 1;
        fractionTm.Denominator = 4;
        pTm.FractionalQuantity = fractionTm;
        pTm.MarkingCode = "MDEwNDYwNzAxMDM1MDI0NjIxNURzPkpSak5FIWpaIR05M2RHVno=";
        const industryTm = new Industry();
        industryTm.IdentifierFoiv = "030";
        industryTm.DocumentDate = "21.11.2023";
        industryTm.DocumentNumber = "1944";
        industryTm.AttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";
        pTm.IndustryAttribute = industryTm;
        kkm.Positions.push(pTm);
 
        const pCheese = new FiscalLine();
        pCheese.Name = "Сыр";
        pCheese.Quantity = 0.5;
        pCheese.PriceWithDiscount = 20;
        pCheese.SumWithDiscount = 10.0;
        pCheese.Tax = "10";
        pCheese.TaxSum = 0.91;
        pCheese.SignMethodCalculation = SignMethodCalculation.FullPayment;
        pCheese.SignCalculationObject = SignCalculationObject.ТМ;
        pCheese.MeasureOfQuantity = MeasureOfQuantity.Kilogram;
        pCheese.SignSubjectCalculationAgent = AgentType.Agent;
        pCheese.MeasurementUnit = "11";
        const markingCheese = new Marking();
        markingCheese.MarkingCode = "MDEwNDYwMjIyMDAwNjU0OTIxNW9wRmNtSx05M2RHVno=";
        pCheese.GoodCodeData = markingCheese;
        const industryCheese = new Industry();
        industryCheese.IdentifierFoiv = "030";
        industryCheese.DocumentDate = "21.11.2023";
        industryCheese.DocumentNumber = "1944";
        industryCheese.AttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";
        pCheese.IndustryAttribute = industryCheese;
        kkm.Positions.push(pCheese);
 
        const bc1 = new BarcodeLine();
        bc1.Type = "CODE128";
        bc1.Value = "ABC-12345";
        bc1.Alignment = "center";
        kkm.Positions.push(bc1);
 
        const bc2 = new BarcodeLine();
        bc2.Type = "QR";
        bc2.Value = "https://shop.ru";
        bc2.Alignment = "center";
        kkm.Positions.push(bc2);
 
        const pic = new PictureLine();
        pic.Value = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
        pic.Alignment = PictureAlignment.Right;
        kkm.Positions.push(pic);
 
        const sep2 = new SeparatorLine();
        sep2.lineStyle = LineStyle.Dotted;
        kkm.Positions.push(sep2);
        
        const epLabels: [ElectronicPaymentMethod, string, string][] = [
            [ElectronicPaymentMethod.FullPrepayment, "M=0", "Не определено"],
            [ElectronicPaymentMethod.PartialPrepayment, "M=1", "Банковская карта"],
            [ElectronicPaymentMethod.Advance, "M=2", "СБП"],
            [ElectronicPaymentMethod.FullPayment, "RRN=123456789012", "Карта *1234"],
            [ElectronicPaymentMethod.PartialPaymentAndCredit, "M=4", "Перевод с банка"],
            [ElectronicPaymentMethod.CreditTransfer, "M=5", "Эл. кошелёк"],
            [ElectronicPaymentMethod.CreditPayment, "M=6", "Иной безнал"],
        ];
        for (const [method, ids, info] of epLabels) {
            const ep = new ElectronicPayment();
            ep.Amount = 10;
            ep.PaymentMethod = method;
            ep.Identifiers = ids;
            ep.AdditionalInformation = info;
            kkm.ElectronicPayments.push(ep);
        }
 
        // Реквизиты чека верхнего уровня
        kkm.AgentSign = AgentType.Agent;
        const agentTop = new Agent();
        agentTop.PayingAgentOperation = "Приём платежей";
        agentTop.PayingAgentPhone = ["+79001234567"];
        agentTop.ReceivePaymentsOperatorPhone = ["+79001234567"];
        agentTop.MoneyTransferOperatorPhone = ["+79001234567"];
        agentTop.MoneyTransferOperatorName = "ООО Рога и копыта";
        agentTop.MoneyTransferOperatorAddress = "г. Москва, ул. Ленина, д. 1";
        agentTop.MoneyTransferOperatorVatin = "7701234560";
        kkm.Agent = agentTop;
 
        const vendorTop = new Vendor();
        vendorTop.Phones = ["+79001234567", "+79007654321"];
        vendorTop.Name = "ООО Ромашка";
        vendorTop.Vatin = "7701234560";
        kkm.Vendor = vendorTop;
 
        const customer = new Customer();
        customer.Info = "ООО Ромашка";
        customer.Vatin = "7701234560";
        customer.Email = "ivanov@mail.ru";
        customer.Phone = "+79001234567";
        customer.DateOfBirth = "01.01.1990";
        customer.Citizenship = "643";
        customer.DocumentTypeCode = "21";
        customer.DocumentData = "4509 123456";
        customer.Address = "г. Москва, ул. Ленина, д. 1";
        kkm.Customer = customer;
 
        kkm.SenderEmail = "ivanov@mail.ru";
        kkm.SaleAddress = "г. Москва, ул. Ленина, д. 1";
        kkm.SaleLocation = "https://shop.ru";
 
        const userAttr = new UserAttribute();
        userAttr.Name = "НомерЗаказа";
        userAttr.Value = "42";
        kkm.UserAttribute = userAttr;
 
        const opAttr = new OperationalAttribute();
        opAttr.DateTime = "2026.04.09 11:20:00";
        opAttr.OperationId = 42;
        opAttr.OperationData = "Оплата по договору";
        kkm.OperationalAttribute = opAttr;
 
        const industryTop = new Industry();
        industryTop.IdentifierFoiv = "030";
        industryTop.DocumentDate = "21.11.2023";
        industryTop.DocumentNumber = "1944";
        industryTop.AttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";
        kkm.IndustryAttribute = industryTop;
 
        kkm.TimeZone = CheckTimeZone.MskPlus5;
        kkm.TextBefore = "Текст 1";
        kkm.TextAfter = "Текст 2";

 
        const payments = new Payments();
        payments.Cash = 50;
        payments.ElectronicPayment = 70;
        payments.AdvancePayment = 70;
        payments.Credit = 70;
        payments.CashProvision = 60;
        kkm.Payments = payments;
 
        await kkm.PrintCheck();
        if (!kkm.Ok) throw new Error(kkm.ErrorDescription);
    }
 
    
}

const examples = new CheckSamples();

const definitions: ExampleDefinition[] = [
    { id: "checkSample01", group: GROUP, title: "Продажа (базовый чек)", method: "POST", run: (s) => examples.checkSample01(s) },
    { id: "checkSample02", group: GROUP, title: "Подакцизный товар", method: "POST", run: (s) => examples.checkSample02(s) },
    { id: "checkSample03", group: GROUP, title: "Часовая зона", method: "POST", run: (s) => examples.checkSample03(s) },
    { id: "checkSample04", group: GROUP, title: "Продажа", method: "POST", run: (s) => examples.checkSample04(s) },
    { id: "checkSample05", group: GROUP, title: "Покупка", method: "POST", run: (s) => examples.checkSample05(s) },
    { id: "checkSample06", group: GROUP, title: "Возврат Покупки", method: "POST", run: (s) => examples.checkSample06(s) },
    { id: "checkSample07", group: GROUP, title: "Сумма предоплатой (зачетом аванса)", method: "POST", run: (s) => examples.checkSample07(s) },
    { id: "checkSample08", group: GROUP, title: "Сумма встречным предоставлением", method: "POST", run: (s) => examples.checkSample08(s) },
    { id: "checkSample09", group: GROUP, title: "Сумма постоплатой (в кредит)", method: "POST", run: (s) => examples.checkSample09(s) },
    { id: "checkSample10", group: GROUP, title: "Сумма безналичными средствами", method: "POST", run: (s) => examples.checkSample10(s) },
    { id: "checkSample11", group: GROUP, title: "Все способы оплаты", method: "POST", run: (s) => examples.checkSample11(s) },
    { id: "checkSample12", group: GROUP, title: "Все ставки НДС", method: "POST", run: (s) => examples.checkSample12(s) },
    { id: "checkSample13", group: GROUP, title: "Данные агент и поставщика в позиции", method: "POST", run: (s) => examples.checkSample13(s) },
    { id: "checkSample14", group: GROUP, title: "Агент", method: "POST", run: (s) => examples.checkSample14(s) },
    { id: "checkSample15", group: GROUP, title: "Комиссионер", method: "POST", run: (s) => examples.checkSample15(s) },
    { id: "checkSample16", group: GROUP, title: "Поверенный", method: "POST", run: (s) => examples.checkSample16(s) },
    { id: "checkSample17", group: GROUP, title: "Платежный субагент", method: "POST", run: (s) => examples.checkSample17(s) },
    { id: "checkSample18", group: GROUP, title: "Платежный агент", method: "POST", run: (s) => examples.checkSample18(s) },
    { id: "checkSample20", group: GROUP, title: "Банковский платежный субагент", method: "POST", run: (s) => examples.checkSample20(s) },
    { id: "checkSample21", group: GROUP, title: "Банковский платежный агент", method: "POST", run: (s) => examples.checkSample21(s) },
    { id: "checkSample19", group: GROUP, title: "Дробное количество маркированного товара", method: "POST", run: (s) => examples.checkSample19(s) },
    { id: "checkSample22", group: GROUP, title: "Данные платёжного агента и поставщика в заголовке", method: "POST", run: (s) => examples.checkSample22(s) },
    { id: "checkSample23", group: GROUP, title: "ОСН", method: "POST", run: (s) => examples.checkSample23(s) },
    { id: "checkSample24", group: GROUP, title: "ПСН", method: "POST", run: (s) => examples.checkSample24(s) },
    { id: "checkSample25", group: GROUP, title: "ЕСН", method: "POST", run: (s) => examples.checkSample25(s) },
    { id: "checkSample26", group: GROUP, title: "ЕНВД", method: "POST", run: (s) => examples.checkSample26(s) },
    { id: "checkSample27", group: GROUP, title: "УСНД_Р", method: "POST", run: (s) => examples.checkSample27(s) },
    { id: "checkSample28", group: GROUP, title: "УСН", method: "POST", run: (s) => examples.checkSample28(s) },
    { id: "checkSample29", group: GROUP, title: "100 позиций", method: "POST", run: (s) => examples.checkSample29(s) },
    { id: "checkSample30", group: GROUP, title: "Позиция с акцизом, страной происхождения, таможенной декларацией и скидкой", method: "POST", run: (s) => examples.checkSample30(s) },
    { id: "checkSample31", group: GROUP, title: "Коррекция цены при количестве 7 и сумме 10 рублей", method: "POST", run: (s) => examples.checkSample31(s) },
    { id: "checkSample32", group: GROUP, title: "Коррекция цены при количестве 0,001", method: "POST", run: (s) => examples.checkSample32(s) },
    { id: "checkSample33", group: GROUP, title: "Коррекция цены с округлением до копейки", method: "POST", run: (s) => examples.checkSample33(s) },
    { id: "checkSample34", group: GROUP, title: "Коррекция цены", method: "POST", run: (s) => examples.checkSample34(s) },
    { id: "checkSample35", group: GROUP, title: "Все признаки предмета расчета", method: "POST", run: (s) => examples.checkSample35(s) },
    { id: "checkSample36", group: GROUP, title: "Все признаки способа расчета", method: "POST", run: (s) => examples.checkSample36(s) },
    { id: "checkSample37", group: GROUP, title: "Все значения мер количества", method: "POST", run: (s) => examples.checkSample37(s) },
    { id: "checkSample38", group: GROUP, title: "Сведения об оплате безналичными", method: "POST", run: (s) => examples.checkSample38(s) },
    { id: "checkSample39", group: GROUP, title: "Электронный чек", method: "POST", run: (s) => examples.checkSample39(s) },
    { id: "checkSample40", group: GROUP, title: "Все виды штрихкода", method: "POST", run: (s) => examples.checkSample40(s) },
    { id: "checkSample41", group: GROUP, title: "Все фискальные и нефискальные данные в одной позиции", method: "POST", run: (s) => examples.checkSample41(s) },
    { id: "checkSample42", group: GROUP, title: "Чек с нефискальными строками", method: "POST", run: (s) => examples.checkSample42(s) },
    { id: "checkSample43", group: GROUP, title: "Нулевое количество автоматически заменяется на единицу", method: "POST", run: (s) => examples.checkSample43(s) },
    { id: "checkSample44", group: GROUP, title: "Возврат с дополнительным реквизитом", method: "POST", run: (s) => examples.checkSample44(s) },
    { id: "checkSample45", group: GROUP, title: "Штрихкод без указанного типа", method: "POST", run: (s) => examples.checkSample45(s) },
    { id: "checkSample46", group: GROUP, title: "Коррекция малой суммы с распределением по нескольким видам оплаты", method: "POST", run: (s) => examples.checkSample46(s) },
    { id: "checkSample47", group: GROUP, title: "Комплексный чек: все способы электронной оплаты", method: "POST", run: (s) => examples.checkSample47(s) },
    { id: "checkSample48", group: GROUP, title: "Данные агента в позиции", method: "POST", run: (s) => examples.checkSample48(s) },
    { id: "checkSample49", group: GROUP, title: "Подакцизный товар с указанием суммы акциза.", method: "POST", run: (s) => examples.checkSample49(s) },
    { id: "checkSample50", group: GROUP, title: "Товар со страной происхождения и номером таможенной декларации", method: "POST", run: (s) => examples.checkSample50(s) },
    { id: "checkSample51", group: GROUP, title: "код страны происхождения товара", method: "POST", run: (s) => examples.checkSample51(s) },
    { id: "checkSample52", group: GROUP, title: "Позиция c указанием отдела со скидкой", method: "POST", run: (s) => examples.checkSample52(s) },
    { id: "checkSample53", group: GROUP, title: "Частичная оплата чека", method: "POST", run: (s) => examples.checkSample53(s) },
    { id: "checkSample54", group: GROUP, title: "Сдача наличными при переплате", method: "POST", run: (s) => examples.checkSample54(s) },
    { id: "checkSample56", group: GROUP, title: "512 некорректный код маркировки - Код маркировки заблокирован по постановлению", method: "POST", run: (s) => examples.checkSample56(s) },
    { id: "checkSample57", group: GROUP, title: "Цена ниже МРЦ", method: "POST", run: (s) => examples.checkSample57(s) },
    { id: "checkSample58", group: GROUP, title: "Два одинаковых кода маркировки в двух позициях", method: "POST", run: (s) => examples.checkSample58(s) },
    { id: "checkSample59", group: GROUP, title: "Указание отраслевого реквизита", method: "POST", run: (s) => examples.checkSample59(s) },
    { id: "checkSample60", group: GROUP, title: "Указание кода маркировки в фискальной строке", method: "POST", run: (s) => examples.checkSample60(s) },
    { id: "checkSample61", group: GROUP, title: "100 маркированных позиций", method: "POST", run: (s) => examples.checkSample61(s) },
    { id: "checkSample62", group: GROUP, title: "128 маркированных позиций", method: "POST", run: (s) => examples.checkSample62(s) },
    { id: "checkSample63", group: GROUP, title: "Заполненный goodCodeData", method: "POST", run: (s) => examples.checkSample63(s) },
    { id: "checkSample64", group: GROUP, title: "Комплексный чек: заголовочные реквизиты и атрибуты", method: "POST", run: (s) => examples.checkSample64(s) },
    { id: "checkSample65", group: GROUP, title: "GS1M без явного указания MarkingCode", method: "POST", run: (s) => examples.checkSample65(s) },
    { id: "checkSample66", group: GROUP, title: "Код маркировки передан без кодирования Base64", method: "POST", run: (s) => examples.checkSample66(s) },
    { id: "checkSample67", group: GROUP, title: "Единица измерения указана без кода меры количества", method: "POST", run: (s) => examples.checkSample67(s) },
    { id: "checkSample68", group: GROUP, title: "Маркированный товар без указания типа маркировки", method: "POST", run: (s) => examples.checkSample68(s) },
    { id: "checkSample69", group: GROUP, title: "Импортный маркированный подакцизный товар с таможенной декларацией", method: "POST", run: (s) => examples.checkSample69(s) },
    { id: "printCheckReturn", group: GROUP, title: "Печать чека возврата", method: "POST", run: (s) => examples.printCheckReturn(s) },
    { id: "printCheckReturnAdvance", group: GROUP, title: "Печать чека возврата аванса", method: "POST", run: (s) => examples.printCheckReturnAdvance(s) },
    { id: "printCheckReturnByFpAsync", group: GROUP, title: "Асинхронная печать чека возврата по ФП", method: "POST", run: (s) => examples.printCheckReturnByFpAsync(s) },
    { id: "checkSampleComplex", group: GROUP, title: "Комплексный чек: товар, скидка, маркировка, частичное выбытие, подарочная карта, комиссия", method: "POST", run: (s) => examples.checkSampleComplex(s) },
    { id: "checkSampleUltimate", group: GROUP, title: "Комплексный чек: все объекты, НДС, агент, маркировка", method: "POST", run: (s) => examples.checkSampleUltimate(s) }
];

export default definitions;