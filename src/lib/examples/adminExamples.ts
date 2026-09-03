import { DeviceSettings, ServiceSettings, ProxyConfig, DeviceType, ConnectionMethod } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

const KKT_GROUP = "Администрирование|ККТ";
const SERVICE_GROUP = "Администрирование|Служба";

class AdminExamples {
    async deviceList({ kkm }: Sample) {
        await kkm.GetDeviceList();
    }

    async getDeviceListByPool({ kkm }: Sample) {
        kkm.PoolName = "pool";
        await kkm.GetDeviceListByPool();
    }

    async connect({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.Connect();
    }

    private buildDeviceSettings(deviceName: string, cashierName: string, cashierVatin: string): DeviceSettings {
        const settings = new DeviceSettings();
        settings.DeviceName = deviceName;
        settings.DeviceType = DeviceType.Shtrih;
        settings.Available = true;
        settings.MethodConnection = ConnectionMethod.Com;
        settings.PortNumber = 1;
        settings.BaudRate = 9600;
        settings.IpAddress = "192.168.0.109";
        settings.TcpPort = 7778;
        settings.Password = "30";
        settings.SerialNumber = "0392790042005043";
        settings.SenderEmail = "ivanov@mail.ru";
        settings.Cashier = cashierName;
        settings.CashierVatin = cashierVatin;
        settings.Vatin = "7700000000";
        settings.OrganizationName = "ООО 'Ромашка'";
        settings.SaleAddress = "г.Улан-Удэ, ул.Виноградная, д11А, офис 25";
        settings.ClientSaleLocation = "Офис";
        settings.TimeoutConnection = 5000;
        settings.TimeoutWaitForPrinting = 60000;
        settings.OfdAddress = "ofd.example.ru";
        settings.OfdPort = 7777;
        return settings;
    }

    async addDevice({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DeviceSettings = this.buildDeviceSettings(deviceName, cashierName, cashierVatin);
        await kkm.AddDevice();
    }

    async updateDevice({ kkm, deviceName, cashierName, cashierVatin }: Sample) {
        kkm.DeviceName = deviceName;
        kkm.DeviceSettings = this.buildDeviceSettings(deviceName, cashierName, cashierVatin);
        await kkm.UpdateDevice();
    }

    async deleteDevice({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.DeleteDevice();
    }

    async lineLength({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetLineLength();
    }

    async status({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetStatus();
    }

    async shiftStatus({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetShiftStatus();
    }

    async totals({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetTotals();
    }

    async rebootDevice({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.RebootDevice();
    }

    async setDeviceFont({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        const settings = new DeviceSettings();
        settings.TemplateSettingH1 = "1";
        settings.TemplateSettingH2 = "1";
        settings.TemplateSettingH3 = "2";
        settings.TemplateSettingH4 = "2";
        settings.TemplateSettingH5 = "2";
        kkm.DeviceSettings = settings;
        await kkm.SetDeviceFont();
    }

    async getPoolList({ kkm }: Sample) {
        await kkm.GetPoolList();
    }

    async overAll({ kkm, deviceName }: Sample) {
        kkm.DeviceName = deviceName;
        await kkm.GetOverAll();
    }

    async getServiceSettings({ kkm }: Sample) {
        await kkm.GetServiceSettings();
    }

    async saveServiceSettings({ kkm }: Sample) {
        const proxy = new ProxyConfig();
        proxy.IsUseProxy = false;
        proxy.IpAddress = "";
        proxy.Port = 0;
        proxy.Name = "";
        proxy.Password = "";

        const settings = new ServiceSettings();
        settings.WcfServicePort = 4398;
        settings.WebServicePort = 8888;
        settings.ServiceTimeOut = "00:00:15";
        settings.ProxyServerSettings = proxy;
        settings.MaxQueueSize = 100;
        settings.RepeatPrintingOnError = false;
        kkm.ServiceSettings = settings;
        await kkm.SaveServiceSettings();
    }
}

const examples = new AdminExamples();

const definitions: ExampleDefinition[] = [
    { id: "deviceList", group: KKT_GROUP, title: "Список ККМ", needDevice: false, method: "GET", run: (s) => examples.deviceList(s) },
    { id: "getDeviceListByPool", group: KKT_GROUP, title: "Список ККТ по пулу", method: "GET", run: (s) => examples.getDeviceListByPool(s) },
    { id: "connect", group: KKT_GROUP, title: "Информация о ККТ", method: "GET", run: (s) => examples.connect(s) },
    { id: "addDevice", group: KKT_GROUP, title: "Добавление ККТ", method: "POST", run: (s) => examples.addDevice(s) },
    { id: "deleteDevice", group: KKT_GROUP, title: "Удаление ККТ", method: "DELETE", run: (s) => examples.deleteDevice(s) },
    { id: "updateDevice", group: KKT_GROUP, title: "Редактирование ККТ", method: "PUT", run: (s) => examples.updateDevice(s) },
    { id: "lineLength", group: KKT_GROUP, title: "Ширина строки", method: "GET", run: (s) => examples.lineLength(s) },
    { id: "status", group: KKT_GROUP, title: "Статус ККМ", method: "GET", run: (s) => examples.status(s) },
    { id: "shiftStatus", group: KKT_GROUP, title: "Статус смены", method: "GET", run: (s) => examples.shiftStatus(s) },
    { id: "totals", group: KKT_GROUP, title: "Итоги смены", method: "GET", run: (s) => examples.totals(s) },
    { id: "rebootDevice", group: KKT_GROUP, title: "Перезапуск ККТ", method: "POST", run: (s) => examples.rebootDevice(s) },
    { id: "setDeviceFont", group: KKT_GROUP, title: "Настройки шрифта шаблона", method: "POST", run: (s) => examples.setDeviceFont(s) },
    { id: "getPoolList", group: KKT_GROUP, title: "Список пулов", method: "GET", run: (s) => examples.getPoolList(s) },
    { id: "overAll", group: KKT_GROUP, title: "Общие счётчики", method: "GET", run: (s) => examples.overAll(s) },
    { id: "getServiceSettings", group: SERVICE_GROUP, title: "Получение настроек службы", method: "GET", run: (s) => examples.getServiceSettings(s) },
    { id: "saveServiceSettings", group: SERVICE_GROUP, title: "Сохранение настроек службы", method: "POST", run: (s) => examples.saveServiceSettings(s) },
];

export default definitions;