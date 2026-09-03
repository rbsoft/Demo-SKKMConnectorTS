import {
    TemplateParameters,
    TemplateItem,
    PrintLine,
    SeparatorLine,
    PrintFormBarcode,
    Picture,
    PictureAlignment,
    PrintLineType,
    PrintAlignment,
    PrintFont,
    BarcodeType,
    PrintTemplateType,
} from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

const GROUP = "Работа с ККМ|Нефискальные чеки|Рекламные чеки";

/** Общая тестовая картинка (1×1 пиксель) для примеров с изображением в шаблоне. */
const SAMPLE_PICTURE_BASE64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

/** Группа "Рекламные чеки" (шаблоны печати) — аналог 5 файлов:*/
class TemplateExamples {
    private buildItems(firstLineText: string): TemplateItem[] {
        const textItem = new TemplateItem();
        const textLine = new PrintLine();
        textLine.Type = PrintLineType.Text;
        textLine.Line = firstLineText;
        textLine.LineRight = "Информация";
        textLine.Alignment = PrintAlignment.Right;
        textLine.Font = PrintFont.H1;
        textLine.Wrap = true;
        textItem.PrintLine = textLine;

        const sumItem = new TemplateItem();
        const sumLine = new PrintLine();
        sumLine.Type = PrintLineType.Text;
        sumLine.Line = "Сумма";
        sumLine.LineRight = "1 250,00";
        sumLine.Alignment = PrintAlignment.Left;
        sumLine.Font = PrintFont.Normal;
        sumLine.Wrap = false;
        sumItem.PrintLine = sumLine;

        const sepItem = new TemplateItem();
        const sepLine = new PrintLine();
        sepLine.Type = PrintLineType.Separator;
        const separator = new SeparatorLine();
        separator.lineStyle = 0;
        sepLine.SeparatorLine = separator;
        sepItem.PrintLine = sepLine;

        const barcodeItem = new TemplateItem();
        const barcodeLine = new PrintLine();
        barcodeLine.Type = PrintLineType.Barcode;
        barcodeLine.Alignment = PrintAlignment.Right;
        const barcode = new PrintFormBarcode();
        barcode.Type = BarcodeType.QR;
        barcode.Value = "https://www.rbsoft.ru/";
        barcode.PrintText = 0;
        barcode.Height = 30;
        barcode.BarWidth = 6;
        barcodeLine.Barcode = barcode;
        barcodeItem.PrintLine = barcodeLine;

        const pictureItem = new TemplateItem();
        const pictureLine = new PrintLine();
        pictureLine.Type = PrintLineType.Picture;
        pictureLine.Alignment = PrintAlignment.Right;
        pictureLine.Scale = 100;
        const picture = new Picture();
        picture.PictureBase64 = SAMPLE_PICTURE_BASE64;
        picture.Alignment = PictureAlignment.Center;
        picture.Width = 200;
        picture.Height = 80;
        pictureLine.Picture = picture;
        pictureItem.PrintLine = pictureLine;

        return [textItem, sumItem, sepItem, barcodeItem, pictureItem];
    }

    async addTemplate({ kkm }: Sample) {
        const params = new TemplateParameters();
        params.Name = "Template32";
        params.Type = PrintTemplateType.CheckLines;
        params.TemplateItems = this.buildItems("Текст");
        kkm.TemplateParameters = params;
        await kkm.AddTemplate();
    }

    async updateTemplate({ kkm }: Sample) {
        const params = new TemplateParameters();
        params.Name = "name120";
        params.Type = PrintTemplateType.Advertisement;
        params.TemplateItems = this.buildItems("Текс222т");
        kkm.TemplateParameters = params;
        await kkm.UpdateTemplate();
    }

    async deleteTemplate({ kkm }: Sample) {
        kkm.TemplateName = "name1221212121220";
        await kkm.DeleteTemplate();
    }

    async getTemplateList({ kkm }: Sample) {
        await kkm.GetTemplateList();
    }

    async getTemplate({ kkm }: Sample) {
        kkm.TemplateName = "Template32";
        await kkm.GetTemplate();
    }
}

const examples = new TemplateExamples();

const definitions: ExampleDefinition[] = [
    { id: "addTemplate", group: GROUP, title: "Создание шаблона печати", method: "POST", needDevice: false, run: (s) => examples.addTemplate(s) },
    { id: "updateTemplate", group: GROUP, title: "Редактирование шаблона печати", method: "PUT", needDevice: false, run: (s) => examples.updateTemplate(s) },
    { id: "deleteTemplate", group: GROUP, title: "Удаление шаблона печати", method: "DELETE", needDevice: false, run: (s) => examples.deleteTemplate(s) },
    { id: "getTemplateList", group: GROUP, title: "Список шаблонов печати", method: "GET", needDevice: false, run: (s) => examples.getTemplateList(s) },
    { id: "getTemplate", group: GROUP, title: "Получение шаблона печати", method: "GET", needDevice: false, run: (s) => examples.getTemplate(s) },
];

export default definitions;