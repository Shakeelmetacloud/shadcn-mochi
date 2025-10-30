export const endpoints = {
  auth: {
    login: "/login",
    signup: "/signup",
    verify: "/login/auth"
  },
  chat: {
    list: "/chat",
    new: "/chat/new",
    create: "/chat/create",
    messages: (chatId: string) => `/chat/${chatId}/messages`,
    send: (chatId: string) => `/chat/${chatId}/send`,
    detail: (chatId: string) => `/chat/${chatId}`
  },
  friends: {
    list: "/friends/list",
    search: "/friends/search",
    invite: "/friends/invite",
    create: "/friends/create",
    accept: "/friends/accept",
    ignore: "/friends/ignore",
    delete: "/friends/delete"
  }
} as const;

export type Endpoints = typeof endpoints;
