import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class Totals extends Sample {
    static readonly ClassName = "Totals";
    static readonly GroupPath = "Администрирование|ККТ";
    static readonly Title = "Итоги смены";
    static readonly SortOrder = 9;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;
        if (await connector.GetTotals()) {
            console.log(`Имя устройства: ${connector.ShiftNumber}`);
            console.log(`Сумма наличных в денежном ящике: ${connector.CashBalance}`);
            console.log(`Сумма внесений: ${connector.ShiftIncomeSum}`);
            console.log(`Кол-во внесений: ${connector.ShiftIncomeCount}`);
            console.log(`Сумма выемок: ${connector.ShiftOutcomeSum}`);
            console.log(`Кол-во выемок: ${connector.ShiftOutcomeCount}`);
            for (const counter of connector.Counter)
                console.log(`Операция: ${counter.Operation} кол-во: ${counter.Count} сумма: ${counter.Sum} корр. кол-во: ${counter.SalesCorrectionCount} корр. сумма: ${counter.SalesCorrectionSum} наличные: ${counter.Cash} безнал: ${counter.Electronically} аванс: ${counter.Prepaid} кредит: ${counter.Credit} бартер: ${counter.Barter} скидка сумма: ${counter.DiscountSum} скидка кол-во: ${counter.DiscountCount} надбавка сумма: ${counter.AddingSum} надбавка кол-во: ${counter.AddingCount}`);
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
