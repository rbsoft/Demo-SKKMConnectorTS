import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class VerifyMarkingTsPiot extends Sample {
    static readonly ClassName = "VerifyMarkingTsPiot";
    static readonly GroupPath = "Работа с ККМ|Работа с маркировкой";
    static readonly Title = "Проверка КМ ТС ПИоТ";
    static readonly SortOrder = 7;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, codes } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;

        // Список КМ (Cis/DataMatrix), несколько КМ перечисляем через запятую:
        connector.Codes = codes;
        if (await connector.VerifyMarkingTsPiot()) {
            for (const report of connector.ReportValues) {
                console.log(!report.Description
                            ? `${report.Key}: ${report.Value}`
                            : `${report.Key}: ${report.Value} — ${report.Description}`);
            }
        } else {
            console.log(`Код ошибки: ${connector.ErrorCode} ${connector.ErrorDescription}`);
        }

        return connector;
    }
}
