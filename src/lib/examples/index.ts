import type { Sample } from "../sample";
import { DeviceList as Ex0 } from "./Администрирование/ККТ/DeviceList";
import { GetDeviceListByPool as Ex1 } from "./Администрирование/ККТ/GetDeviceListByPool";
import { GetKktInfo as Ex2 } from "./Администрирование/ККТ/GetKktInfo";
import { LineLength as Ex3 } from "./Администрирование/ККТ/LineLength";
import { OverAll as Ex4 } from "./Администрирование/ККТ/OverAll";
import { ShiftStatus as Ex5 } from "./Администрирование/ККТ/ShiftStatus";
import { Status as Ex6 } from "./Администрирование/ККТ/Status";
import { Totals as Ex7 } from "./Администрирование/ККТ/Totals";
import { Cash as Ex8 } from "./Работа с ККМ/Денежный ящик/Cash";
import { CashIn as Ex9 } from "./Работа с ККМ/Денежный ящик/CashIn";
import { CashInAsync as Ex10 } from "./Работа с ККМ/Денежный ящик/CashInAsync";
import { CashOut as Ex11 } from "./Работа с ККМ/Денежный ящик/CashOut";
import { CashOutAsync as Ex12 } from "./Работа с ККМ/Денежный ящик/CashOutAsync";
import { GetCashIn as Ex13 } from "./Работа с ККМ/Денежный ящик/GetCashIn";
import { GetCashInList as Ex14 } from "./Работа с ККМ/Денежный ящик/GetCashInList";
import { GetCashOut as Ex15 } from "./Работа с ККМ/Денежный ящик/GetCashOut";
import { GetCashOutList as Ex16 } from "./Работа с ККМ/Денежный ящик/GetCashOutList";
import { OpenCashdrawer as Ex17 } from "./Работа с ККМ/Денежный ящик/OpenCashdrawer";
import { CloseShift as Ex18 } from "./Работа с ККМ/Кассовые смены/CloseShift";
import { CloseShiftAsync as Ex19 } from "./Работа с ККМ/Кассовые смены/CloseShiftAsync";
import { GetCloseShiftList as Ex20 } from "./Работа с ККМ/Кассовые смены/GetCloseShiftList";
import { GetCloseShiftResult as Ex21 } from "./Работа с ККМ/Кассовые смены/GetCloseShiftResult";
import { GetOpenShiftList as Ex22 } from "./Работа с ККМ/Кассовые смены/GetOpenShiftList";
import { GetOpenShiftResult as Ex23 } from "./Работа с ККМ/Кассовые смены/GetOpenShiftResult";
import { GetReportXList as Ex24 } from "./Работа с ККМ/Кассовые смены/GetReportXList";
import { GetReportXResult as Ex25 } from "./Работа с ККМ/Кассовые смены/GetReportXResult";
import { OpenShift as Ex26 } from "./Работа с ККМ/Кассовые смены/OpenShift";
import { OpenShiftAsync as Ex27 } from "./Работа с ККМ/Кассовые смены/OpenShiftAsync";
import { ReportX as Ex28 } from "./Работа с ККМ/Кассовые смены/ReportX";
import { ReportXAsync as Ex29 } from "./Работа с ККМ/Кассовые смены/ReportXAsync";
import { GetCorrection105 as Ex30 } from "./Работа с ККМ/Корректировочные чеки/Корректировки ФФД 1.0.5/GetCorrection105";
import { GetCorrection105List as Ex31 } from "./Работа с ККМ/Корректировочные чеки/Корректировки ФФД 1.0.5/GetCorrection105List";
import { PrintCheckCorrection105 as Ex32 } from "./Работа с ККМ/Корректировочные чеки/Корректировки ФФД 1.0.5/PrintCheckCorrection105";
import { PrintCheckCorrection105Async as Ex33 } from "./Работа с ККМ/Корректировочные чеки/Корректировки ФФД 1.0.5/PrintCheckCorrection105Async";
import { GetCorrection120 as Ex34 } from "./Работа с ККМ/Корректировочные чеки/Корректировки ФФД 1.2/GetCorrection120";
import { GetCorrection120List as Ex35 } from "./Работа с ККМ/Корректировочные чеки/Корректировки ФФД 1.2/GetCorrection120List";
import { PrintCheckCorrection120 as Ex36 } from "./Работа с ККМ/Корректировочные чеки/Корректировки ФФД 1.2/PrintCheckCorrection120";
import { PrintCheckCorrection120Async as Ex37 } from "./Работа с ККМ/Корректировочные чеки/Корректировки ФФД 1.2/PrintCheckCorrection120Async";
import { GetSlip as Ex38 } from "./Работа с ККМ/Нефискальные чеки/GetSlip";
import { GetSlipList as Ex39 } from "./Работа с ККМ/Нефискальные чеки/GetSlipList";
import { PrintSlip as Ex40 } from "./Работа с ККМ/Нефискальные чеки/PrintSlip";
import { PrintSlipAsync as Ex41 } from "./Работа с ККМ/Нефискальные чеки/PrintSlipAsync";
import { GetReportSettlementList as Ex42 } from "./Работа с ККМ/Отчеты/GetReportSettlementList";
import { GetReportSettlementResult as Ex43 } from "./Работа с ККМ/Отчеты/GetReportSettlementResult";
import { ReportSettlement as Ex44 } from "./Работа с ККМ/Отчеты/ReportSettlement";
import { ReportSettlementAsync as Ex45 } from "./Работа с ККМ/Отчеты/ReportSettlementAsync";
import { GetQueueTask as Ex46 } from "./Работа с ККМ/Очередь/GetQueueTask";
import { Check as Ex47 } from "./Работа с ККМ/Печать чеков/Check";
import { GetCheckList as Ex48 } from "./Работа с ККМ/Печать чеков/GetCheckList";
import { GetFiscalSign as Ex49 } from "./Работа с ККМ/Печать чеков/GetFiscalSign";
import { PrintCheck as Ex50 } from "./Работа с ККМ/Печать чеков/PrintCheck";
import { PrintCheckAsync as Ex51 } from "./Работа с ККМ/Печать чеков/PrintCheckAsync";
import { PrintCheckCopy as Ex52 } from "./Работа с ККМ/Печать чеков/PrintCheckCopy";
import { PrintCheckCopyLast as Ex53 } from "./Работа с ККМ/Печать чеков/PrintCheckCopyLast";
import { CheckSample01 as Ex54 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample01";
import { CheckSample05 as Ex55 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample05";
import { CheckSample06 as Ex56 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample06";
import { CheckSample11 as Ex57 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample11";
import { CheckSample13 as Ex58 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample13";
import { CheckSample22 as Ex59 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample22";
import { CheckSample24 as Ex60 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample24";
import { CheckSample25 as Ex61 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample25";
import { CheckSample26 as Ex62 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample26";
import { CheckSample27 as Ex63 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample27";
import { CheckSample28 as Ex64 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample28";
import { CheckSample38 as Ex65 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample38";
import { CheckSample39 as Ex66 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample39";
import { CheckSample40 as Ex67 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample40";
import { CheckSample42 as Ex68 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample42";
import { CheckSample59 as Ex69 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSample59";
import { CheckSampleAdvance as Ex70 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleAdvance";
import { CheckSampleAgent as Ex71 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleAgent";
import { CheckSampleAllVat as Ex72 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleAllVat";
import { CheckSampleAttorney as Ex73 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleAttorney";
import { CheckSampleBankAgent as Ex74 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleBankAgent";
import { CheckSampleBankSubagent as Ex75 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleBankSubagent";
import { CheckSampleBarter as Ex76 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleBarter";
import { CheckSampleCommissioner as Ex77 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleCommissioner";
import { CheckSampleCredit as Ex78 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleCredit";
import { CheckSampleFractional as Ex79 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleFractional";
import { CheckSampleMarkedPiece as Ex80 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleMarkedPiece";
import { CheckSamplePaymentSubagent as Ex81 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSamplePaymentSubagent";
import { CheckSampleSaleReturn as Ex82 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleSaleReturn";
import { CheckSampleWeighedMarked as Ex83 } from "./Работа с ККМ/Печать чеков/Примеры чеков/CheckSampleWeighedMarked";
import { checkSampleUltimate as Ex84 } from "./Работа с ККМ/Печать чеков/Примеры чеков/checkSampleUltimate";
import { CloseSessionRegistrationKM as Ex85 } from "./Работа с ККМ/Работа с маркировкой/CloseSessionRegistrationKM";
import { ConfirmKM as Ex86 } from "./Работа с ККМ/Работа с маркировкой/ConfirmKM";
import { GetProcessingKMResult as Ex87 } from "./Работа с ККМ/Работа с маркировкой/GetProcessingKMResult";
import { OpenSessionRegistrationKM as Ex88 } from "./Работа с ККМ/Работа с маркировкой/OpenSessionRegistrationKM";
import { RequestKM as Ex89 } from "./Работа с ККМ/Работа с маркировкой/RequestKM";
import { VerifyMarking as Ex90 } from "./Работа с ККМ/Работа с маркировкой/VerifyMarking";
import { VerifyMarkingLmcz as Ex91 } from "./Работа с ККМ/Работа с маркировкой/VerifyMarkingLmcz";
import { VerifyMarkingTsPiot as Ex92 } from "./Работа с ККМ/Работа с маркировкой/VerifyMarkingTsPiot";
import { GetTaskStatus as Ex93 } from "./Служебные/GetTaskStatus";
import { GetVersion as Ex94 } from "./Служебные/GetVersion";
import { Ping as Ex95 } from "./Служебные/Ping";

export interface SampleClass {
    new (): Sample;
    readonly ClassName?: string;
    readonly GroupPath?: string;
    readonly Title?: string;
    readonly SortOrder?: number;
    readonly NeedDocumentId?: boolean;
    readonly DocumentIdOptional?: boolean;
    readonly NeedGuid?: boolean;
    readonly GuidOptional?: boolean;
}

export const EXAMPLE_CLASSES: readonly SampleClass[] = [
    Ex0,
    Ex1,
    Ex2,
    Ex3,
    Ex4,
    Ex5,
    Ex6,
    Ex7,
    Ex8,
    Ex9,
    Ex10,
    Ex11,
    Ex12,
    Ex13,
    Ex14,
    Ex15,
    Ex16,
    Ex17,
    Ex18,
    Ex19,
    Ex20,
    Ex21,
    Ex22,
    Ex23,
    Ex24,
    Ex25,
    Ex26,
    Ex27,
    Ex28,
    Ex29,
    Ex30,
    Ex31,
    Ex32,
    Ex33,
    Ex34,
    Ex35,
    Ex36,
    Ex37,
    Ex38,
    Ex39,
    Ex40,
    Ex41,
    Ex42,
    Ex43,
    Ex44,
    Ex45,
    Ex46,
    Ex47,
    Ex48,
    Ex49,
    Ex50,
    Ex51,
    Ex52,
    Ex53,
    Ex54,
    Ex55,
    Ex56,
    Ex57,
    Ex58,
    Ex59,
    Ex60,
    Ex61,
    Ex62,
    Ex63,
    Ex64,
    Ex65,
    Ex66,
    Ex67,
    Ex68,
    Ex69,
    Ex70,
    Ex71,
    Ex72,
    Ex73,
    Ex74,
    Ex75,
    Ex76,
    Ex77,
    Ex78,
    Ex79,
    Ex80,
    Ex81,
    Ex82,
    Ex83,
    Ex84,
    Ex85,
    Ex86,
    Ex87,
    Ex88,
    Ex89,
    Ex90,
    Ex91,
    Ex92,
    Ex93,
    Ex94,
    Ex95,
];
