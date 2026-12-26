import axios from "axios";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

export const api = axios.create({
  baseURL: "http://localhost:8080/api",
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
    webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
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