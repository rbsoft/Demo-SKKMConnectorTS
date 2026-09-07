"use client";

import type { ConnectionSettings } from "@/lib/connectionSettings";

const FIELDS: {
    key: keyof ConnectionSettings;
    placeholder: string;
    type?: "text" | "number";
}[] = [
    { key: "host", placeholder: "Хост, напр. localhost" },
    { key: "port", placeholder: "Порт", type: "number" },
    { key: "token", placeholder: "Токен (api_key)" },
    { key: "device", placeholder: "Имя ККМ, напр. Emu" },
    { key: "cashier", placeholder: "Кассир, напр. Иванов А.И." },
    { key: "cashierVatin", placeholder: "ИНН кассира, напр. 500100732259" },
    { key: "documentId", placeholder: "Id документа (Guid)" },
];

const DATE_FIELDS: {
    key: keyof ConnectionSettings;
    placeholder: string;
}[] = [
    { key: "shiftsFrom", placeholder: "С (yyyy-MM-dd)" },
    { key: "shiftsTo", placeholder: "По (yyyy-MM-dd)" },
];

export function ConnectionPanel({
    value,
    onChange,
}: {
    value: ConnectionSettings;
    onChange: (next: ConnectionSettings) => void;
}) {
    return (
        <div className="space-y-2 p-4">
            <p className="mb-2 text-[11px] font-semibold tracking-wide text-[#7e7e86] uppercase">
                Подключение
            </p>
            {FIELDS.map((field) => (
                <input
                    key={field.key}
                    type={field.type ?? "text"}
                    value={value[field.key]}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                        onChange({
                            ...value,
                            [field.key]:
                                field.type === "number"
                                    ? Number(e.target.value) || 0
                                    : e.target.value,
                        })
                    }
                    className="w-full rounded border border-[#2c2c32] bg-[#1b1b1f] px-2.5 py-1.5 text-[13px] text-[#e4e4e7] placeholder:text-[#5c5c66] outline-none focus:border-[#3f8f53]"
                />
            ))}
            <div className="grid grid-cols-2 gap-2">
                {DATE_FIELDS.map((field) => (
                    <input
                        key={field.key}
                        type="date"
                        value={value[field.key]}
                        placeholder={field.placeholder}
                        title={field.placeholder}
                        onChange={(e) => onChange({ ...value, [field.key]: e.target.value })}
                        className="w-full rounded border border-[#2c2c32] bg-[#1b1b1f] px-2.5 py-1.5 text-[13px] text-[#e4e4e7] placeholder:text-[#5c5c66] outline-none focus:border-[#3f8f53]"
                    />
                ))}
            </div>
        </div>
    );
}