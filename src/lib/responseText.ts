import type { SkkmConnector } from "RBSoftSkkm";

/** Единый конверт ответа, который видит панель справа. */
export interface ResponseEnvelope {
    Result: unknown;
    Code: number;
    Description: string;
    Success: boolean;
}

/**Формирует { Result, Code, Description, Success } из состояния сессии.*/
export function formatResponse(kkm: SkkmConnector): ResponseEnvelope {
    return {
        Result: kkm.LastResult ?? null,
        Code: kkm.ErrorCode,
        Description: kkm.ErrorDescription,
        Success: kkm.Ok,
    };
}