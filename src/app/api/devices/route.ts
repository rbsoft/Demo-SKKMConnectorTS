import { NextRequest, NextResponse } from "next/server";
import { SkkmConnector } from "RBSoftSkkm";

interface DevicesRequestBody {
    address?: string;
    token?: string;
}

/**
 * Список ККТ с сервера через отдельный экземпляр коннектора —
 * полный аналог LoadDevicesAsync() в MainWindow.axaml.cs.
 */
export async function POST(request: NextRequest) {
    const body = (await request.json()) as DevicesRequestBody;
    const kkm = new SkkmConnector();
    kkm.Address = (body.address ?? "").trim();
    kkm.Token = (body.token ?? "").trim();

    try {
        if (kkm.Address.length === 0) {
            return NextResponse.json({
                devices: [],
                error: "Укажите адрес сервера ККМ.",
            });
        }

        const ok = await kkm.GetDeviceList();
        if (!ok) {
            return NextResponse.json({
                devices: [],
                error: `Код ошибки: ${kkm.ErrorCode} ${kkm.ErrorDescription}`,
            });
        }

        const devices = kkm.DeviceList.map((d) => d.DeviceName).filter(
            (name): name is string => typeof name === "string" && name.length > 0
        );
        return NextResponse.json({ devices, error: null });
    } catch (err) {
        return NextResponse.json({
            devices: [],
            error: err instanceof Error ? err.message : String(err),
        });
    } finally {
        kkm.Dispose();
    }
}
