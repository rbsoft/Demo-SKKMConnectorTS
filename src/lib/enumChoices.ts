import { MarkingPlannedStatus, MeasureOfQuantity } from "RBSoftSkkm";

export interface EnumChoice<T extends number> {
    value: T;
    enumName: string;
    label: string;
}

export function formatEnumChoice<T extends number>(choice: EnumChoice<T>): string {
    return `${choice.label} (${choice.enumName})`;
}

export const MEASURES: readonly EnumChoice<MeasureOfQuantity>[] = [
    { value: MeasureOfQuantity.Piece, enumName: "Piece", label: "Штука" },
    { value: MeasureOfQuantity.Gram, enumName: "Gram", label: "Грамм" },
    { value: MeasureOfQuantity.Kilogram, enumName: "Kilogram", label: "Килограмм" },
    { value: MeasureOfQuantity.Tonne, enumName: "Tonne", label: "Тонна" },
    { value: MeasureOfQuantity.Centimeter, enumName: "Centimeter", label: "Сантиметр" },
    { value: MeasureOfQuantity.Decimeter, enumName: "Decimeter", label: "Дециметр" },
    { value: MeasureOfQuantity.Meter, enumName: "Meter", label: "Метр" },
    { value: MeasureOfQuantity.SquareCentimeter, enumName: "SquareCentimeter", label: "Кв. сантиметр" },
    { value: MeasureOfQuantity.SquareDecimeter, enumName: "SquareDecimeter", label: "Кв. дециметр" },
    { value: MeasureOfQuantity.SquareMeter, enumName: "SquareMeter", label: "Кв. метр" },
    { value: MeasureOfQuantity.Milliliter, enumName: "Milliliter", label: "Миллилитр" },
    { value: MeasureOfQuantity.Liter, enumName: "Liter", label: "Литр" },
    { value: MeasureOfQuantity.CubicMeter, enumName: "CubicMeter", label: "Куб. метр" },
    { value: MeasureOfQuantity.KilowattHour, enumName: "KilowattHour", label: "Киловатт-час" },
    { value: MeasureOfQuantity.Gigacalorie, enumName: "Gigacalorie", label: "Гигакалория" },
    { value: MeasureOfQuantity.Day, enumName: "Day", label: "Сутки" },
    { value: MeasureOfQuantity.Hour, enumName: "Hour", label: "Час" },
    { value: MeasureOfQuantity.Minute, enumName: "Minute", label: "Минута" },
    { value: MeasureOfQuantity.Second, enumName: "Second", label: "Секунда" },
    { value: MeasureOfQuantity.Kilobyte, enumName: "Kilobyte", label: "Килобайт" },
    { value: MeasureOfQuantity.Megabyte, enumName: "Megabyte", label: "Мегабайт" },
    { value: MeasureOfQuantity.Gigabyte, enumName: "Gigabyte", label: "Гигабайт" },
    { value: MeasureOfQuantity.Terabyte, enumName: "Terabyte", label: "Терабайт" },
    { value: MeasureOfQuantity.Other, enumName: "Other", label: "Иная единица" },
];

export const PLANNED_STATUSES: readonly EnumChoice<MarkingPlannedStatus>[] = [
    { value: MarkingPlannedStatus.Sold, enumName: "Sold", label: "Реализован" },
    { value: MarkingPlannedStatus.InSale, enumName: "InSale", label: "Мерный товар в реализации" },
    { value: MarkingPlannedStatus.Returned, enumName: "Returned", label: "Возвращён" },
    { value: MarkingPlannedStatus.PartiallyReturned, enumName: "PartiallyReturned", label: "Часть товара возвращена" },
    { value: MarkingPlannedStatus.Unchanged, enumName: "Unchanged", label: "Статус не изменился" },
    { value: MarkingPlannedStatus.NotSpecified, enumName: "NotSpecified", label: "Не задан" },
];
