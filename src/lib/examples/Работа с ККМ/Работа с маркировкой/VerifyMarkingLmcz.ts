import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class VerifyMarkingLmcz extends Sample {
    static readonly ClassName = "VerifyMarkingLmcz";
    static readonly GroupPath = "Работа с ККМ|Работа с маркировкой";
    static readonly Title = "Проверка КМ ЛМ ЧЗ";
    static readonly SortOrder = 8;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, codes } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;

        // Список КМ (Cis/DataMatrix), несколько КМ перечисляем через запятую:
        connector.Codes = codes;
        if (await connector.VerifyMarkingLmcz()) {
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
