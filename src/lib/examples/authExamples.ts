import { ServiceUser, ServiceUserRole } from "skkmconnectorts";
import type { ExampleDefinition } from "../exampleHost";
import type { Sample } from "../sample";

const GROUP = "Авторизация";

class AuthExamples {
    async getUserToken({ kkm }: Sample) {
        kkm.AuthUserName = "Admin";
        kkm.AuthPassword = "Admin";
        await kkm.GetUserToken();
    }

    async getUserList({ kkm }: Sample) {
        await kkm.GetUserList();
    }

    async addUser({ kkm }: Sample) {
        const user = new ServiceUser();
        user.UserName = "Alex";
        user.FullName = "Алексей Петров";
        user.Password = "Admin";
        user.Vatin = "222222";
        user.Role = ServiceUserRole.Employee;
        kkm.ServiceUser = user;
        await kkm.AddUser();
    }

    async deleteUser({ kkm }: Sample) {
        kkm.UserId = "83f43a79-027c-449e-ab97-c3f2a4b6e81c";
        await kkm.DeleteUser();
    }

    async updateUser({ kkm }: Sample) {
        kkm.UserId = "83f43a79-027c-449e-ab97-c3f2a4b6e81c";
        const user = new ServiceUser();
        user.UserName = "artyom";
        user.Password = "Admin21";
        user.FullName = "Челпанов Артем";
        user.Vatin = "221431";
        user.Role = ServiceUserRole.Employee;
        kkm.ServiceUser = user;
        await kkm.UpdateUser();
    }
}

const examples = new AuthExamples();

const definitions: ExampleDefinition[] = [
    { id: "getUserToken", group: GROUP, title: "Получение токена", method: "GET", run: (s) => examples.getUserToken(s) },
    { id: "getUserList", group: GROUP, title: "Список пользователей", method: "GET", run: (s) => examples.getUserList(s) },
    { id: "addUser", group: GROUP, title: "Добавление пользователя", method: "POST", run: (s) => examples.addUser(s) },
    { id: "deleteUser", group: GROUP, title: "Удаление пользователя", method: "DELETE", run: (s) => examples.deleteUser(s) },
    { id: "updateUser", group: GROUP, title: "Редактирование пользователя", method: "PUT", run: (s) => examples.updateUser(s) },
];

export default definitions;