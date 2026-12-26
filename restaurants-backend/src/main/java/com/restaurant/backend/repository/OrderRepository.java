package com.restaurant.backend.repository;

import com.restaurant.backend.entity.Order;
import com.restaurant.backend.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Order> findByDeliveryRiderIdAndStatus(Long riderId, OrderStatus status);
    List<Order> findAllByOrderByCreatedAtDesc(); // Shows the kitchen newest orders first
}
