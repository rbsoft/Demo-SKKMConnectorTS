import { SkkmConnector, CheckTimeZone, CheckType, MeasureOfQuantity, SignCalculationObject, SignMethodCalculation, TaxRate, TaxSystem } from "RBSoftSkkm";
import { Sample } from "../../../../sample";

/**
 * Онлайн-оплата: электронный чек, расчёт в сети Интернет, покупатель,
 * отраслевые / пользовательские / операционные реквизиты.
 */
export class CheckSample39 extends Sample {
    static readonly ClassName = "CheckSample39";
    static readonly GroupPath = "Работа с ККМ|Печать чеков|Примеры чеков";
    static readonly Title = "Онлайн оплата";
    static readonly SortOrder = 30;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, cashierName, cashierVatin } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        // ФИО кассира:
        connector.CashierName = cashierName;
        // ИНН кассира (необязательно):
        connector.CashierVatin = cashierVatin;
        // NewCheck — очищает предыдущий чек и задаёт тип операции, систему налогообложения
        // CheckType.Sale задаёт чеку тип операции «приход».
        // TaxSystem.Osn задаёт чеку систему налогообложения ОСН (общая).
        connector.NewCheck(CheckType.Sale, TaxSystem.Osn);

        // Шапка и подвал чека
        connector.TextBefore = "Текст до товаров";
        connector.TextAfter = "Текст после товаров";

        // Добавляем позицию в чек
        connector.AddPosition(
            "Услуга",
            1,
            250,
            250,
            TaxRate.Vat20, // ставка НДС 20%
            SignCalculationObject.Service, // услуга
            SignMethodCalculation.FullPayment, // полный расчёт
            MeasureOfQuantity.Piece); // штуки

        // Электронный чек и расчёт в сети Интернет
        connector.IsElectronically = true;
        connector.IsOperationOnline = true;

        // Данные о продаже
        connector.SenderEmail = "ivanov@mail.ru";
        connector.SaleAddress = "г. Москва, ул. Ленина, д. 1";
        connector.SaleLocation = "https://shop.ru";

        // Часовой пояс (2 — МСК)
        connector.TimeZone = CheckTimeZone.Msk;

        // Доп. реквизит чека
        connector.AdditionalAttribute = "6702704322";

        // Данные покупателя
        connector.CustomerInfo = "Иванов И. И.";
        connector.CustomerVatin = "500100732259";
        connector.CustomerEmail = "ivanov@mail.ru";
        connector.CustomerPhone = "+79001234567";
        connector.CustomerDateOfBirth = "01.01.1990";
        connector.CustomerCitizenship = "643";
        connector.CustomerDocumentTypeCode = "21";
        connector.CustomerDocumentData = "4509 123456";
        connector.CustomerAddress = "г. Москва, ул. Ленина, д. 1";

        // Дополнительный реквизит пользователя (тег 1086)
        connector.UserAttributeName = "НомерЗаказа";
        connector.UserAttributeValue = "42";

        // Операционный реквизит чека (тег 1270)
        connector.OperationalAttributeDateTime = "03.07.2026";
        connector.OperationalAttributeOperationID = 1;
        connector.OperationalAttributeOperationData = "Оплата по договору";

        // Отраслевой реквизит чека (теги 1262–1265)
        connector.IndustryAttributeIdentifierFoiv = "030";
        connector.IndustryAttributeDocumentDate = "21.11.2023";
        connector.IndustryAttributeDocumentNumber = "1944";
        connector.IndustryAttributeAttributeValue = "UUID=8f3a9d1c-7e2b-4a5f-9c8d-1e2f3a4b5c6d&Time=1746530733410";

        connector.Cash = 250; // сумма наличными

        if (await connector.PrintCheck()) {
            console.log(`Идентификатор документа: ${connector.DocId}`);
            console.log(`Время операции: ${connector.ServerTime}`);
            console.log(`Адрес сайта уполномоченного органа(ФНС) в сети «Интернет»: ${connector.FnFnsUrl}`);
            console.log(`Серийный номер фискального накопителя: ${connector.FnSerialNumber}`);
            console.log(`Регистрационный номер ККТ: ${connector.RnNumber}`);
            console.log(`Номер смены: ${connector.ShiftNumber}`);
            console.log(`Номер чека: ${connector.CheckNumber}`);
            console.log(`Дата и время документа по часам ФН: ${connector.FiscalDatetime}`);
            console.log(`ФП чека: ${connector.FiscalSign}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
