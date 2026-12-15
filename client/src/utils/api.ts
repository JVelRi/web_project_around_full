import { API_URL, TOKEN_KEY } from "./constants";
import type { UserData, CardData, CardFormData } from "../types/types";

type SigninResponse = UserData & { token: string };

class Api {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    withAuth = true,
  ): Promise<T> {
    const token = withAuth ? localStorage.getItem(TOKEN_KEY) : null;

    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.message ?? `Error ${res.status}`);
    }

    return res.json();
  }

  signup(email: string, password: string) {
    return this.request<UserData>(
      "/signup",
      { method: "POST", body: JSON.stringify({ email, password }) },
      false,
    );
  }

  signin(email: string, password: string) {
    return this.request<SigninResponse>(
      "/signin",
      { method: "POST", body: JSON.stringify({ email, password }) },
      false,
    );
  }

  getUserInfo() {
    return this.request<UserData>("/users/me");
  }

  updateUserInfo(name: string, about: string) {
    return this.request<UserData>("/users/me", {
      method: "PATCH",
      body: JSON.stringify({ name, about }),
    });
  }

  updateUserAvatar(avatar: string) {
    return this.request<UserData>("/users/me/avatar", {
      method: "PATCH",
      body: JSON.stringify({ avatar }),
    });
  }

  getCardInfo() {
    return this.request<CardData[]>("/cards");
  }

  addCard(data: CardFormData) {
    return this.request<CardData>("/cards", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  deleteCard(cardId: string) {
    return this.request<unknown>(`/cards/${cardId}`, {
      method: "DELETE",
    });
  }

  changeLikeStatus(cardId: string, isLiked: boolean) {
    return this.request<CardData>(`/cards/${cardId}/likes`, {
      method: isLiked ? "DELETE" : "PUT",
    });
  }
}

const api = new Api(API_URL);

export default api;
