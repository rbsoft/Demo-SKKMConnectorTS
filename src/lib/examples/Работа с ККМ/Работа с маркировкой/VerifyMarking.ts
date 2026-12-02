import { SkkmConnector } from "RBSoftSkkm";
import { Sample } from "../../../sample";

export class VerifyMarking extends Sample {
    static readonly ClassName = "VerifyMarking";
    static readonly GroupPath = "Работа с ККМ|Работа с маркировкой";
    static readonly Title = "Проверка КМ";
    static readonly SortOrder = 6;

    override async run(): Promise<SkkmConnector> {
        const { connector, deviceName, codes } = this;

        // Имя ККТ:
        connector.DeviceName = deviceName;

        // Список КМ (Cis/DataMatrix), несколько КМ перечисляем через запятую:
        connector.Codes = codes;
        if (await connector.VerifyMarking()) {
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
