import axios from "axios";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

// Automatically attach the JWT token to every API request
api.interceptors.request.use((config) => {
  const saved = localStorage.getItem("restaurant_user");
  if (saved) {
    const user = JSON.parse(saved);
    if (user.token) {
      config.headers.Authorization = "Bearer " + user.token;
    }
  }
  return config;
});

export function connectOrderSocket(topic, onMessage) {
  const client = new Client({
    webSocketFactory: () => new SockJS(`${API_BASE_URL}/ws`),
    reconnectDelay: 5000,
    onConnect: () => {
      client.subscribe(topic, (msg) => {
        onMessage(JSON.parse(msg.body));
      });
    },
  });
  client.activate();
  return client;
}