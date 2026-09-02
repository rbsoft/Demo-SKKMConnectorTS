import { Cashier, Customer, FiscalLine, Payments, Agent, Vendor, TextLine, SeparatorLine, BarcodeLine, PictureLine, Marking, FractionalQuantity, Industry, ElectronicPayment, LineStyle, UserAttribute, OperationalAttribute, CheckType, TaxSystem, SignMethodCalculation, SignCalculationObject, MeasureOfQuantity, AgentType, CheckTimeZone, PictureAlignment } from "skkmconnectorts";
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
        line.Price = price;
        line.Sum = price;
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
        line.Quantity = 1; line.Price = 30; line.Sum = 30; line.DiscountSum = 0;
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
        line1.Name = "Бутылка с водой 1л."; line1.Quantity = 1; line1.Price = 10; line1.Sum = 10;
        line1.Department = 0; line1.Tax = "20"; line1.TaxSum = 0;
        line1.SignMethodCalculation = SignMethodCalculation.FullPayment; line1.SignCalculationObject = SignCalculationObject.ExcisableGoods; line1.ExciseAmount = 1;
        kkm.Positions.push(line1);
        const line2 = new FiscalLine();
        line2.Name = "Пиво"; line2.Quantity = 3; line2.Price = 10.5; line2.Sum = 31.5;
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
        line.Name = "Бутылка с водой 1л."; line.Quantity = 2; line.Price = 50; line.Sum = 100;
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
            line.Name = name; line.Quantity = 1; line.Price = 100; line.Sum = 100;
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
        line.Name = "Бутылка с водой 1л."; line.Quantity = 1.234; line.Price = 750; line.Sum = 750;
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
        line.Name = "Услуга"; line.Quantity = 1; line.Price = 90; line.Sum = 90;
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
        const names = ["Вода 1л.", "Хлеб", "Молоко 1л.", "Сок 1л."];
        for (let i = 0; i < 100; i++) {
            const line = new FiscalLine();
            line.Name = names[i % names.length]!;
            line.Quantity = 1; line.Price = 1; line.Sum = 1;
            line.Tax = "none"; line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = 100; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample30: Позиция с акцизом, страной происхождения, таможенной декларацией и скидкой. */
    async checkSample30(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Сигареты"; line.ProductCode = "2402 20 900 0";
        line.Quantity = 2; line.Price = 50; line.Sum = 90; line.DiscountSum = 10;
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
        line.Name = "Вода 1л."; line.Quantity = 7; line.Price = 1.43; line.Sum = 10.0;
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
        line.Name = "Вода 1л."; line.Quantity = 0.001; line.Price = 100; line.Sum = 0.1;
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
        line.Name = "Вода 1л."; line.Quantity = 1.5; line.Price = 0.67; line.Sum = 1.01;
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
        line.Name = "Вода 1л."; line.Quantity = 3; line.Price = 3.33; line.Sum = 10.0;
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
            line.Name = name; line.Quantity = 1; line.Price = 1; line.Sum = 1;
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
            line.Name = name; line.Quantity = 1; line.Price = 10; line.Sum = 10;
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
            line.Name = name; line.Quantity = 1; line.Price = 1; line.Sum = 1;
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
        ep1.Amount = 60; ep1.PaymentMethod = 3; ep1.Identifiers = "RRN=123456789012"; ep1.AdditionalInformation = "Карта *1234";
        kkm.ElectronicPayments.push(ep1);
        const ep2 = new ElectronicPayment();
        ep2.Amount = 40; ep2.PaymentMethod = 3; ep2.Identifiers = "RRN=987654321000"; ep2.AdditionalInformation = "СБП";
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
        line.Name = "Услуга"; line.Quantity = 1; line.Price = 250; line.Sum = 250;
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
        line.Name = "Вода 1л."; line.Quantity = 1; line.Price = 10; line.Sum = 10;
        line.Tax = "none"; line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasurementUnit = "шт";
        kkm.Positions.push(line);
        const barcodes: { type: string; code: string }[] = [{ type: "QR", code: "https://shop.ru/check" }, { type: "EAN13", code: "4601234567893" }, { type: "EAN8", code: "96385074" }, { type: "CODE128", code: "ABC-12345" }, { type: "CODE39", code: "CODE39-TEST" }, { type: "CODE93", code: "CODE93" }, { type: "PDF417", code: "pdf417-payload" }, { type: "UPCA", code: "012345678905" }, { type: "UPCE", code: "04252614" }, { type: "ITF", code: "1234567890" }, { type: "CODABAR", code: "A123456A" }, { type: "CODE32", code: "01234567" }];
        for (const { type, code } of barcodes) {
            const barcode = new BarcodeLine();
            barcode.Type = type; barcode.Barcode = code; barcode.Alignment = "center";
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
        line.Name = "Вода 1л."; line.Quantity = 1; line.Price = 50; line.Sum = 50;
        line.Tax = "20"; line.TaxSum = 8.33;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(line);

        const thanks = new TextLine(); thanks.Text = "Спасибо за покупку"; thanks.Font = "Small"; thanks.Alignment = "center";
        kkm.Positions.push(thanks);

        const qr = new BarcodeLine(); qr.Type = "QR"; qr.Barcode = "https://shop.ru/loyalty"; qr.Alignment = "center";
        kkm.Positions.push(qr);

        const ean = new BarcodeLine(); ean.Type = "EAN13"; ean.Barcode = "4601234567890"; ean.Alignment = "left";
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
        line.Name = "Вода 1л."; line.Quantity = 0; line.Price = 100; line.Sum = 100;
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
        line.Name = "Вода 1л."; line.Quantity = 1; line.Price = 101; line.Sum = 101;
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
        const barcode = new BarcodeLine(); barcode.Type = ""; barcode.Barcode = "123";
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
            line.Name = name; line.Quantity = qty; line.Price = price; line.Sum = sum;
            line.Tax = "none"; line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.Goods; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = 1.19; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample47: Комплексный чек со всеми поддерживаемыми реквизитами. */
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
        line.Name = "Сигареты"; line.Quantity = 1; line.Price = 200; line.Sum = 200;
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
        line.Name = "Товар импортный"; line.Quantity = 1; line.Price = 100; line.Sum = 100;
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
        line.Name = "Товар импортный"; line.Quantity = 1; line.Price = 100; line.Sum = 100;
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
        line.Name = "Вода 1л."; line.Quantity = 2; line.Price = 50; line.Sum = 90; line.DiscountSum = 10;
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
        line.Name = "Вода 1л."; line.Quantity = 1; line.Price = 100; line.Sum = 100;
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
        line.Name = "Сыр"; line.Quantity = 0.353; line.Price = 200; line.Sum = 70.6;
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
        line.Name = "Молоко 1л."; line.Quantity = 1; line.Price = 80; line.Sum = 80;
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
            line.Name = "Сыр"; line.Quantity = qty; line.Price = 300; line.Sum = sum;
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
        line.Name = "Молоко 1л."; line.Quantity = 1; line.Price = 101; line.Sum = 101;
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
        line.Name = "Молоко 1л."; line.Quantity = 1; line.Price = 55; line.Sum = 55;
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
        for (let i = 1; i <= 100; i++) {
            const line = new FiscalLine();
            line.Name = "Молоко 1л."; line.Quantity = 1; line.Price = 1; line.Sum = 1;
            line.Tax = "none"; line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking(); marking.MarkingCode = this.fakeMarkingCode(i);
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = 100; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample62: 128 маркированных позиций. */
    async checkSample62(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        for (let i = 1; i <= 128; i++) {
            const line = new FiscalLine();
            line.Name = "Молоко 1л."; line.Quantity = 1; line.Price = 1; line.Sum = 1;
            line.Tax = "none"; line.TaxSum = 0;
            line.SignMethodCalculation = SignMethodCalculation.FullPayment; line.SignCalculationObject = SignCalculationObject.ТМ; line.MeasureOfQuantity = MeasureOfQuantity.Piece;
            const marking = new Marking(); marking.MarkingCode = this.fakeMarkingCode(i);
            line.GoodCodeData = marking;
            kkm.Positions.push(line);
        }
        const payments = new Payments(); payments.Cash = 128; kkm.Payments = payments;
        await kkm.PrintCheck();
    }

    /** checkSample63: Заполненный goodCodeData. */
    async checkSample63(sample: Sample) {
        this.base(sample, 1, 0);
        const { kkm } = sample;
        const line = new FiscalLine();
        line.Name = "Молоко 1л."; line.Quantity = 1; line.Price = 40; line.Sum = 40;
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

    /** checkSample64: Комплексный чек со всеми поддерживаемыми реквизитами. */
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
        ep.Amount = 100; ep.PaymentMethod = 3; ep.Identifiers = "RRN=1"; ep.AdditionalInformation = "Карта *1234";
        kkm.ElectronicPayments.push(ep);

        const title = new TextLine(); title.Text = "Комплексный чек"; title.Font = "Big"; title.Alignment = "center";
        kkm.Positions.push(title);

        const cheese = new FiscalLine();
        cheese.Name = "Сыр"; cheese.Quantity = 0.5; cheese.Price = 200; cheese.Sum = 100;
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
        milk1.Name = "Молоко 1л."; milk1.Quantity = 1; milk1.Price = 80; milk1.Sum = 80;
        milk1.Tax = "20"; milk1.TaxSum = 0;
        milk1.SignMethodCalculation = SignMethodCalculation.FullPayment; milk1.SignCalculationObject = SignCalculationObject.ТМ; milk1.MeasureOfQuantity = MeasureOfQuantity.Piece;
        const fractional = new FractionalQuantity(); fractional.Numerator = 1; fractional.Denominator = 4;
        milk1.FractionalQuantity = fractional;
        kkm.Positions.push(milk1);

        const milk2 = new FiscalLine();
        milk2.Name = "Молоко 1л."; milk2.Quantity = 2; milk2.Price = 15; milk2.Sum = 30;
        milk2.Tax = "22"; milk2.TaxSum = 5.41;
        milk2.SignMethodCalculation = SignMethodCalculation.FullPayment; milk2.SignCalculationObject = SignCalculationObject.Goods; milk2.MeasureOfQuantity = MeasureOfQuantity.Piece;
        kkm.Positions.push(milk2);

        const qr = new BarcodeLine(); qr.Type = "QR"; qr.Barcode = "https://shop.ru"; qr.Alignment = "center";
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
        line.Name = "Молоко 1л."; line.Quantity = 1; line.Price = 101; line.Sum = 101;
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
        line.Name = "Молоко 1л."; line.Quantity = 1; line.Price = 101; line.Sum = 101;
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
        line.Name = "Сыр"; line.Quantity = 0.353; line.Price = 200; line.Sum = 70.6;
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
        line.Name = "Молоко 1л."; line.Quantity = 1; line.Price = 101; line.Sum = 101;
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
        line.Name = "Коньяк 0.5л."; line.Quantity = 1; line.Price = 2480; line.Sum = 2480;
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
        line1.Price = 60;
        line1.Sum = 60;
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
        line2.Price = 21.85;
        line2.Sum = 21.85;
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
        line.Price = 10;
        line.Sum = 10;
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
        line.Price = 73.18;
        line.Sum = 73.18;
        line.DiscountSum = 0;
        line.Department = 1;
        line.Tax = "20";
        line.TaxSum = 0;
        line.SignMethodCalculation = SignMethodCalculation.FullPayment;
        line.SignCalculationObject = SignCalculationObject.Service;
        kkm.Positions.push(line);

        await kkm.PrintCheckAsync();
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
    { id: "checkSample47", group: GROUP, title: "Комплексный чек со всеми поддерживаемыми реквизитами", method: "POST", run: (s) => examples.checkSample47(s) },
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
    { id: "checkSample64", group: GROUP, title: "Комплексный чек со всеми поддерживаемыми реквизитами", method: "POST", run: (s) => examples.checkSample64(s) },
    { id: "checkSample65", group: GROUP, title: "GS1M без явного указания MarkingCode", method: "POST", run: (s) => examples.checkSample65(s) },
    { id: "checkSample66", group: GROUP, title: "Код маркировки передан без кодирования Base64", method: "POST", run: (s) => examples.checkSample66(s) },
    { id: "checkSample67", group: GROUP, title: "Единица измерения указана без кода меры количества", method: "POST", run: (s) => examples.checkSample67(s) },
    { id: "checkSample68", group: GROUP, title: "Маркированный товар без указания типа маркировки", method: "POST", run: (s) => examples.checkSample68(s) },
    { id: "checkSample69", group: GROUP, title: "Импортный маркированный подакцизный товар с таможенной декларацией", method: "POST", run: (s) => examples.checkSample69(s) },
    { id: "printCheckReturn", group: GROUP, title: "Печать чека возврата", method: "POST", run: (s) => examples.printCheckReturn(s) },
    { id: "printCheckReturnAdvance", group: GROUP, title: "Печать чека возврата аванса", method: "POST", run: (s) => examples.printCheckReturnAdvance(s) },
    { id: "printCheckReturnByFpAsync", group: GROUP, title: "Асинхронная печать чека возврата по ФП", method: "POST", run: (s) => examples.printCheckReturnByFpAsync(s) },
];

export default definitions;
