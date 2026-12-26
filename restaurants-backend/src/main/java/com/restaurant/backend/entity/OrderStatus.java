package com.restaurant.backend.entity;

public enum OrderStatus {
	PLACED,
    PREPARING,
    READY_FOR_PICKUP,
    OUT_FOR_DELIVERY,
    DELIVERED,
    CANCELLED
}
