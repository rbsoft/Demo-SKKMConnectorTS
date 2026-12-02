"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { KmConfirmationType, type MarkingPlannedStatus, type MeasureOfQuantity } from "RBSoftSkkm";
import { parseOptionalDate, type ConnectionSettingsData } from "@/lib/connectionSettings";
import { formatEnumChoice, MEASURES, PLANNED_STATUSES } from "@/lib/enumChoices";
import type { ExampleItemDto } from "@/lib/exampleHost";

const INPUT_CLASS =
    "h-[32px] w-full rounded-[4px] border border-[#2C2C32] bg-[#1B1B1F] px-[10px] text-[14px] text-[#E6E6EA] placeholder:text-[#7E7E86] transition-colors hover:border-[#45454D] focus:border-[#0078D4] focus:bg-[#1B1B1F] outline-none";

const MONTH_NAMES = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
];

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

function formatDateDots(date: Date): string {
    const dd = String(date.getDate()).padStart(2, "0");
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = String(date.getFullYear()).padStart(4, "0");
    return `${dd}.${mm}.${yyyy}`;
}

function startOfDay(date: Date): Date {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setHours(0, 0, 0, 0);
    return d;
}

interface SelectOption<T> {
    value: T;
    label: string;
}

function FluentComboBox<T extends string | number>({
    value,
    options,
    placeholder,
    tooltip,
    onChange,
    onOpen,
    loading,
    emptyText = "Нет данных",
}: {
    value: T | "";
    options: readonly SelectOption<T>[];
    placeholder?: string;
    tooltip?: string;
    onChange: (val: T) => void;
    onOpen?: () => void;
    loading?: boolean;
    emptyText?: string;
}) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement | null>(null);

    const selectedOption = options.find((o) => o.value === value);
    const displayLabel = selectedOption
        ? selectedOption.label
        : value !== ""
          ? String(value)
          : (placeholder ?? "");
    const isPlaceholder = !selectedOption && value === "";

    useEffect(() => {
        if (!open) return;
        function handleOutside(e: MouseEvent) {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        function handleKey(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }
        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleKey);
        };
    }, [open]);

    function toggle() {
        const next = !open;
        setOpen(next);
        if (next) onOpen?.();
    }

    return (
        <div ref={rootRef} className="relative w-full">
            <button
                type="button"
                title={tooltip}
                onClick={toggle}
                aria-expanded={open}
                className="flex h-[32px] w-full items-center justify-between rounded-[4px] border border-[#2C2C32] bg-[#1B1B1F] pl-[10px] pr-[8px] text-left text-[14px] transition-colors hover:border-[#45454D]"
            >
                <span className={`truncate ${isPlaceholder ? "text-[#7E7E86]" : "text-[#E6E6EA]"}`}>
                    {displayLabel}
                </span>
                <ChevronDown size={15} className="ml-1 shrink-0 text-[#8E8E98]" />
            </button>

            {open && (
                <div className="absolute right-0 left-0 z-40 mt-[2px] max-h-[320px] overflow-y-auto rounded-[6px] border border-[#3D3D44] bg-[#252529] p-[4px] shadow-xl">
                    {loading ? (
                        <div className="px-[10px] py-[6px] text-[13px] text-[#8E8E98]">
                            Загрузка списка…
                        </div>
                    ) : options.length === 0 ? (
                        <div className="px-[10px] py-[6px] text-[13px] text-[#8E8E98]">
                            {emptyText}
                        </div>
                    ) : (
                        options.map((opt) => {
                            const selected = opt.value === value;
                            return (
                                <button
                                    key={String(opt.value)}
                                    type="button"
                                    onClick={() => {
                                        onChange(opt.value);
                                        setOpen(false);
                                    }}
                                    className={`flex w-full items-center rounded-[4px] px-[10px] py-[5px] text-left text-[14px] transition-colors ${
                                        selected
                                            ? "bg-[#0F548C] text-white"
                                            : "text-[#E6E6EA] hover:bg-[#34343B]"
                                    }`}
                                >
                                    <span className="truncate">{opt.label}</span>
                                </button>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}

function CalendarDateBox({
    value,
    onChange,
    placeholder,
    tooltip,
    minDate,
    maxDate,
}: {
    value: string;
    onChange: (next: string) => void;
    placeholder: string;
    tooltip: string;
    minDate: Date | null;
    maxDate: Date | null;
}) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement | null>(null);

    const parsedCurrent = useMemo(() => {
        const p = parseOptionalDate(value, "");
        return p.ok ? p.date : null;
    }, [value]);

    const [viewYear, setViewYear] = useState(() => (parsedCurrent ?? new Date()).getFullYear());
    const [viewMonth, setViewMonth] = useState(() => (parsedCurrent ?? new Date()).getMonth());

    function toggleCalendar() {
        const next = !open;
        if (next) {
            const base = parsedCurrent ?? maxDate ?? new Date();
            setViewYear(base.getFullYear());
            setViewMonth(base.getMonth());
        }
        setOpen(next);
    }

    useEffect(() => {
        if (!open) return;
        function handleOutside(e: MouseEvent) {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        function handleKey(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }
        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleKey);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleKey);
        };
    }, [open]);

    const daysGrid = useMemo(() => {
        const firstDay = new Date(viewYear, viewMonth, 1);
        const startOffset = (firstDay.getDay() + 6) % 7; // Пн = 0 .. Вс = 6
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        const cells: (Date | null)[] = [];
        for (let i = 0; i < startOffset; i++) cells.push(null);
        for (let d = 1; d <= daysInMonth; d++) {
            cells.push(new Date(viewYear, viewMonth, d));
        }
        return cells;
    }, [viewYear, viewMonth]);

    function isDisabled(day: Date): boolean {
        const t = startOfDay(day).getTime();
        if (minDate && t < startOfDay(minDate).getTime()) return true;
        if (maxDate && t > startOfDay(maxDate).getTime()) return true;
        return false;
    }

    function prevMonth() {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    }

    function nextMonth() {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    }

    return (
        <div ref={rootRef} className="relative w-full">
            <div className="relative flex items-center">
                <input
                    type="text"
                    value={value}
                    placeholder={placeholder}
                    title={tooltip}
                    onChange={(e) => onChange(e.target.value)}
                    className={`${INPUT_CLASS} pr-[32px]`}
                />
                <button
                    type="button"
                    title="Выбрать дату"
                    onClick={toggleCalendar}
                    className="absolute right-[4px] flex h-[24px] w-[26px] cursor-pointer items-center justify-center rounded-[3px] text-[#7E7E86] transition-colors hover:text-[#E6E6EA]"
                >
                    <Calendar size={15} />
                </button>
            </div>

            {open && (
                <div className="absolute left-0 z-40 mt-[4px] w-[236px] rounded-[6px] border border-[#3D3D44] bg-[#252529] p-[10px] shadow-xl">
                    <div className="mb-[8px] flex items-center justify-between">
                        <button
                            type="button"
                            onClick={prevMonth}
                            title="Предыдущий месяц"
                            className="flex h-[26px] w-[26px] items-center justify-center rounded-[4px] text-[#C9C9CF] hover:bg-[#34343B]"
                        >
                            <ChevronLeft size={15} />
                        </button>
                        <span className="text-[13px] font-semibold text-[#E6E6EA]">
                            {MONTH_NAMES[viewMonth]} {viewYear}
                        </span>
                        <button
                            type="button"
                            onClick={nextMonth}
                            title="Следующий месяц"
                            className="flex h-[26px] w-[26px] items-center justify-center rounded-[4px] text-[#C9C9CF] hover:bg-[#34343B]"
                        >
                            <ChevronRight size={15} />
                        </button>
                    </div>

                    <div className="mb-[4px] grid grid-cols-7 text-center text-[11px] font-medium text-[#8E8E98]">
                        {WEEKDAYS.map((w) => (
                            <span key={w}>{w}</span>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-[2px]">
                        {daysGrid.map((day, idx) => {
                            if (!day) return <span key={`empty-${idx}`} className="h-[28px]" />;
                            const disabled = isDisabled(day);
                            const selected =
                                parsedCurrent !== null &&
                                startOfDay(parsedCurrent).getTime() === startOfDay(day).getTime();
                            return (
                                <button
                                    key={day.toISOString()}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => {
                                        onChange(formatDateDots(day));
                                        setOpen(false);
                                    }}
                                    className={`flex h-[28px] items-center justify-center rounded-[4px] text-[12px] transition-colors ${
                                        disabled
                                            ? "cursor-not-allowed text-[#52525A]"
                                            : selected
                                              ? "bg-[#0078D4] font-semibold text-white"
                                              : "text-[#E6E6EA] hover:bg-[#34343B]"
                                    }`}
                                >
                                    {day.getDate()}
                                </button>
                            );
                        })}
                    </div>

                    {value.trim().length > 0 && (
                        <button
                            type="button"
                            onClick={() => {
                                onChange("");
                                setOpen(false);
                            }}
                            className="mt-[8px] w-full rounded-[4px] border border-[#38383E] bg-[#1E1E22] py-[4px] text-[12px] text-[#C9C9CF] hover:bg-[#2E2E34]"
                        >
                            Очистить
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

function FluentCheckBox({
    checked,
    onChange,
    label,
    tooltip,
}: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
    tooltip: string;
}) {
    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            title={tooltip}
            onClick={() => onChange(!checked)}
            className="flex w-full cursor-pointer items-center gap-[8px] py-[2px] text-left select-none"
        >
            <span
                className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
                    checked
                        ? "border-[#0078D4] bg-[#0078D4] text-white"
                        : "border-[#5A5A64] bg-[#1B1B1F] hover:border-[#7E7E86]"
                }`}
            >
                {checked && <Check size={13} strokeWidth={3} />}
            </span>
            <span className="truncate text-[13px] text-[#E6E6EA]">{label}</span>
        </button>
    );
}

const CONFIRMATION_OPTIONS: readonly SelectOption<KmConfirmationType>[] = [
    { value: KmConfirmationType.Included, label: "Включён в документ (Included)" },
    { value: KmConfirmationType.NotIncluded, label: "Не включён в документ (NotIncluded)" },
];

const IS_PROCESSED_OPTIONS: readonly SelectOption<string>[] = [
    { value: "null", label: "Обработка: не задано" },
    { value: "true", label: "Обработка: успешные (true)" },
    { value: "false", label: "Обработка: неуспешные (false)" },
];

const MEASURE_OPTIONS: readonly SelectOption<MeasureOfQuantity>[] = MEASURES.map((m) => ({
    value: m.value,
    label: formatEnumChoice(m),
}));

const PLANNED_STATUS_OPTIONS: readonly SelectOption<MarkingPlannedStatus>[] = PLANNED_STATUSES.map(
    (s) => ({
        value: s.value,
        label: formatEnumChoice(s),
    })
);

export function ConnectionPanel({
    value,
    onChange,
    selectedExample,
}: {
    value: ConnectionSettingsData;
    onChange: (next: ConnectionSettingsData) => void;
    selectedExample: ExampleItemDto | null;
}) {
    const [deviceNames, setDeviceNames] = useState<string[]>([]);
    const [loadingDevices, setLoadingDevices] = useState(false);
    const [deviceTooltip, setDeviceTooltip] = useState(
        "Нажмите, чтобы получить список ККТ с сервера"
    );
    const deviceLoadVersion = useRef(0);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const fieldSet = useMemo(
        () => new Set(selectedExample?.fields ?? []),
        [selectedExample]
    );
    const anyField = (...names: string[]) => names.some((n) => fieldSet.has(n));

    // Ограничение периода как в MainWindow.LimitPeriod()
    const { fromEnd, toStart } = useMemo(() => {
        const today = startOfDay(new Date());
        const pFrom = parseOptionalDate(value.fromText, "");
        const pTo = parseOptionalDate(value.toText, "");
        const fromDate = pFrom.ok ? pFrom.date : null;
        const toDate = pTo.ok ? pTo.date : null;

        let maxFrom = today;
        if (toDate && startOfDay(toDate).getTime() < today.getTime()) {
            maxFrom = startOfDay(toDate);
        }
        return {
            fromEnd: maxFrom,
            toStart: fromDate ? startOfDay(fromDate) : null,
        };
    }, [value.fromText, value.toText]);

    async function loadDevices() {
        const version = ++deviceLoadVersion.current;
        const currentSelected = value.device;
        setLoadingDevices(true);

        try {
            const res = await fetch("/api/devices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ address: value.address, token: value.token }),
            });
            const data = (await res.json()) as { devices: string[]; error: string | null };
            if (version !== deviceLoadVersion.current) return;

            if (data.error) {
                setDeviceTooltip("Не удалось получить список ККТ: " + data.error);
                setDeviceNames(currentSelected ? [currentSelected] : []);
                return;
            }

            setDeviceTooltip("Нажмите, чтобы получить список ККТ с сервера");
            setDeviceNames(data.devices);
            if (currentSelected && !data.devices.includes(currentSelected)) {
                onChange({ ...value, device: "" });
            }
        } catch (err) {
            if (version !== deviceLoadVersion.current) return;
            const msg = err instanceof Error ? err.message : String(err);
            setDeviceTooltip("Не удалось получить список ККТ: " + msg);
            setDeviceNames(currentSelected ? [currentSelected] : []);
        } finally {
            if (version === deviceLoadVersion.current) {
                setLoadingDevices(false);
            }
        }
    }

    const deviceOptions = useMemo<SelectOption<string>[]>(() => {
        const list =
            deviceNames.length > 0
                ? deviceNames
                : value.device
                  ? [value.device]
                  : [];
        return list.map((n) => ({ value: n, label: n }));
    }, [deviceNames, value.device]);

    async function handleFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        const form = new FormData();
        form.append("file", file);
        try {
            const res = await fetch("/api/upload", { method: "POST", body: form });
            const data = (await res.json()) as { filePath?: string };
            if (data.filePath) {
                onChange({ ...value, filePath: data.filePath });
            }
        } catch {
            onChange({ ...value, filePath: file.name });
        } finally {
            e.target.value = "";
        }
    }

    const showMarkingQty = anyField("markingQuantity");
    const showMeasure = anyField("measureOfQuantity");

    return (
        <div className="mb-[10px] flex flex-col gap-[6px]">
            <div className="text-[11px] font-semibold text-[#7E7E86] uppercase select-none">
                ПОДКЛЮЧЕНИЕ
            </div>

            <input
                type="text"
                value={value.address}
                placeholder="Адрес сервера, напр. localhost:4398"
                onChange={(e) => onChange({ ...value, address: e.target.value })}
                className={INPUT_CLASS}
            />

            <input
                type="text"
                value={value.token}
                placeholder="Токен (api_key)"
                onChange={(e) => onChange({ ...value, token: e.target.value })}
                className={INPUT_CLASS}
            />

            <FluentComboBox<string>
                value={value.device}
                options={deviceOptions}
                placeholder="Имя ККТ"
                tooltip={deviceTooltip}
                loading={loadingDevices}
                emptyText="Список ККТ пуст или сервер недоступен"
                onOpen={loadDevices}
                onChange={(device) => onChange({ ...value, device })}
            />

            {anyField("cashierName", "cashierVatin") && (
                <div className="grid grid-cols-[minmax(0,1fr)_116px] gap-[6px]">
                    <input
                        type="text"
                        value={value.cashier}
                        placeholder="Кассир, напр. Иванов А.И."
                        onChange={(e) => onChange({ ...value, cashier: e.target.value })}
                        className={INPUT_CLASS}
                    />
                    <input
                        type="text"
                        value={value.cashierVatin}
                        placeholder="ИНН кассира"
                        onChange={(e) => onChange({ ...value, cashierVatin: e.target.value })}
                        className={INPUT_CLASS}
                    />
                </div>
            )}

            {anyField("documentId") && (
                <input
                    type="text"
                    value={value.documentId}
                    placeholder={
                        selectedExample?.documentIdOptional
                            ? "Id документа для повторной печати (необязательно)"
                            : "Id документа (DocId / taskId)"
                    }
                    onChange={(e) => onChange({ ...value, documentId: e.target.value })}
                    className={INPUT_CLASS}
                />
            )}

            {anyField("fromDate", "toDate") && (
                <div className="grid grid-cols-2 gap-[6px]">
                    <CalendarDateBox
                        value={value.fromText}
                        onChange={(fromText) => onChange({ ...value, fromText })}
                        placeholder="С (необяз.)"
                        tooltip="from: пусто - параметр не отправляется"
                        minDate={null}
                        maxDate={fromEnd}
                    />
                    <CalendarDateBox
                        value={value.toText}
                        onChange={(toText) => onChange({ ...value, toText })}
                        placeholder="По (необяз.)"
                        tooltip="to: пусто - параметр не отправляется"
                        minDate={toStart}
                        maxDate={null}
                    />
                </div>
            )}

            {anyField("filePath") && (
                <div className="flex items-stretch gap-[6px]">
                    <input
                        type="text"
                        readOnly
                        value={value.filePath}
                        placeholder="Картинка (BMP/PNG)"
                        className={`${INPUT_CLASS} min-w-0 flex-1`}
                    />
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".bmp,.png"
                        className="hidden"
                        onChange={handleFilePicked}
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="shrink-0 rounded-[4px] border border-[#3A3A40] bg-[#2D2D32] px-[10px] text-[13px] text-[#E6E6EA] transition-colors hover:bg-[#36363C]"
                    >
                        Обзор…
                    </button>
                </div>
            )}

            {anyField("pool") && (
                <input
                    type="text"
                    value={value.pool}
                    placeholder="Имя пула (Pool)"
                    onChange={(e) => onChange({ ...value, pool: e.target.value })}
                    className={INPUT_CLASS}
                />
            )}

            {anyField("checkNumber") && (
                <input
                    type="text"
                    value={value.checkNumberText}
                    placeholder="Номер ФД (CheckNumber), напр. 1"
                    onChange={(e) => onChange({ ...value, checkNumberText: e.target.value })}
                    className={INPUT_CLASS}
                />
            )}

            {anyField("cashAmount") && (
                <input
                    type="text"
                    value={value.cashAmountText}
                    placeholder="Сумма (CashAmount), напр. 1000"
                    onChange={(e) => onChange({ ...value, cashAmountText: e.target.value })}
                    className={INPUT_CLASS}
                />
            )}

            {anyField("guid") && (
                <input
                    type="text"
                    value={value.guid}
                    placeholder={
                        selectedExample?.guidOptional
                            ? "Guid (создаётся при RequestKM)"
                            : "Guid из проверки КМ (RequestKM)"
                    }
                    onChange={(e) => onChange({ ...value, guid: e.target.value })}
                    className={INPUT_CLASS}
                />
            )}

            {anyField("confirmationType") && (
                <FluentComboBox<KmConfirmationType>
                    value={value.confirmationType}
                    options={CONFIRMATION_OPTIONS}
                    tooltip="Признак подтверждения кода маркировки (ConfirmationType)"
                    onChange={(confirmationType) => onChange({ ...value, confirmationType })}
                />
            )}

            {anyField("codes") && (
                <textarea
                    value={value.codes}
                    placeholder="Коды маркировки (Codes), несколько через запятую"
                    onChange={(e) => onChange({ ...value, codes: e.target.value })}
                    className="max-h-[120px] min-h-[64px] w-full resize-y rounded-[4px] border border-[#2C2C32] bg-[#1B1B1F] px-[10px] py-[6px] text-[14px] text-[#E6E6EA] placeholder:text-[#7E7E86] transition-colors hover:border-[#45454D] focus:border-[#0078D4] outline-none"
                />
            )}

            {anyField("shiftNumber") && (
                <input
                    type="text"
                    value={value.shiftNumberText}
                    placeholder="Смена (необяз.), напр. 1"
                    title="shift: пусто - параметр не отправляется"
                    onChange={(e) => onChange({ ...value, shiftNumberText: e.target.value })}
                    className={INPUT_CLASS}
                />
            )}

            {anyField("isProcessed") && (
                <FluentComboBox<string>
                    value={value.isProcessed === null ? "null" : String(value.isProcessed)}
                    options={IS_PROCESSED_OPTIONS}
                    tooltip="isProcessed: «не задано» - параметр не отправляется"
                    onChange={(raw) =>
                        onChange({
                            ...value,
                            isProcessed: raw === "true" ? true : raw === "false" ? false : null,
                        })
                    }
                />
            )}

            {anyField("markingCode") && (
                <input
                    type="text"
                    value={value.markingCode}
                    placeholder="Код маркировки в Base64 (MarkingCode)"
                    onChange={(e) => onChange({ ...value, markingCode: e.target.value })}
                    className={INPUT_CLASS}
                />
            )}

            {(showMarkingQty || showMeasure) && (
                <div
                    className={
                        showMarkingQty && showMeasure
                            ? "grid grid-cols-2 gap-[6px]"
                            : "flex flex-col"
                    }
                >
                    {showMarkingQty && (
                        <input
                            type="text"
                            value={value.markingQuantityText}
                            placeholder="Количество (Quantity)"
                            onChange={(e) =>
                                onChange({ ...value, markingQuantityText: e.target.value })
                            }
                            className={INPUT_CLASS}
                        />
                    )}
                    {showMeasure && (
                        <FluentComboBox<MeasureOfQuantity>
                            value={value.measureOfQuantity}
                            options={MEASURE_OPTIONS}
                            tooltip="Мера количества (MeasureOfQuantity), таблица 114 ФФД"
                            onChange={(measureOfQuantity) =>
                                onChange({ ...value, measureOfQuantity })
                            }
                        />
                    )}
                </div>
            )}

            {anyField("fractionalQuantityNumerator", "fractionalQuantityDenominator") && (
                <div className="grid grid-cols-2 gap-[6px]">
                    <input
                        type="text"
                        value={value.fractionalNumeratorText}
                        placeholder="Числитель дроби"
                        onChange={(e) =>
                            onChange({ ...value, fractionalNumeratorText: e.target.value })
                        }
                        className={INPUT_CLASS}
                    />
                    <input
                        type="text"
                        value={value.fractionalDenominatorText}
                        placeholder="Знаменатель дроби"
                        onChange={(e) =>
                            onChange({ ...value, fractionalDenominatorText: e.target.value })
                        }
                        className={INPUT_CLASS}
                    />
                </div>
            )}

            {anyField("plannedStatus") && (
                <FluentComboBox<MarkingPlannedStatus>
                    value={value.plannedStatus}
                    options={PLANNED_STATUS_OPTIONS}
                    tooltip="Планируемый статус товара (PlannedStatus), таблица 105 ФФД"
                    onChange={(plannedStatus) => onChange({ ...value, plannedStatus })}
                />
            )}

            {anyField("notSendToServer") && (
                <FluentCheckBox
                    checked={value.notSendToServer}
                    onChange={(notSendToServer) => onChange({ ...value, notSendToServer })}
                    label="Не отправлять в ОИСМ (NotSendToServer)"
                    tooltip="Результат проверки не отправлять на сервер ОИСМ"
                />
            )}

            {anyField("waitForResult") && (
                <FluentCheckBox
                    checked={value.waitForResult}
                    onChange={(waitForResult) => onChange({ ...value, waitForResult })}
                    label="Ждать ответа ОИСМ (WaitForResult)"
                    tooltip="Признак ожидания ответа ОИСМ"
                />
            )}
        </div>
    );
}
