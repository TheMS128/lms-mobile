/** @param now время сервера: часы телефона могут идти неверно */
export const isOverdue = (deadline: string | null, now: number) => deadline !== null && now > Date.parse(deadline);
