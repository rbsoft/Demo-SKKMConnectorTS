import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class OverAll extends Sample {
    static readonly ClassName = "OverAll";
    static readonly GroupPath = "Администрирование|ККТ";
    static readonly Title = "Общие счётчики";
    static readonly SortOrder = 13;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.GetOverall()) {
            console.log(`Не обнуляемая сумма: ${connector.NonZeroSum}`);
            console.log(`Сумма наличных в денежном ящике: ${connector.CashAmount}`);
            for (const counter of connector.Counter)
                console.log(`Операция: ${counter.Operation} кол-во: ${counter.Count} сумма: ${counter.Sum} корр. кол-во: ${counter.SalesCorrectionCount} корр. сумма: ${counter.SalesCorrectionSum} наличные: ${counter.Cash} безнал: ${counter.Electronically} аванс: ${counter.Prepaid} кредит: ${counter.Credit} бартер: ${counter.Barter} скидка сумма: ${counter.DiscountSum} скидка кол-во: ${counter.DiscountCount} надбавка сумма: ${counter.AddingSum} надбавка кол-во: ${counter.AddingCount}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
