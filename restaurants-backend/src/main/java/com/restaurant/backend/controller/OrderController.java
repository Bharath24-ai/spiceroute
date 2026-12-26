package com.restaurant.backend.controller;

import com.restaurant.backend.entity.*;
import com.restaurant.backend.repository.*;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")

public class OrderController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final MenuItemRepository menuItemRepository;
    private final SimpMessagingTemplate messagingTemplate; // Sends real-time WebSocket updates

    public record OrderItemRequest(Long menuItemId, Integer quantity) {}
    public record PlaceOrderRequest(Long customerId, String deliveryAddress, List<OrderItemRequest> items) {}

    // Customer: place a new order
    @PostMapping
    public Order placeOrder(@RequestBody PlaceOrderRequest request) {
        User customer = userRepository.findById(request.customerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        Order order = new Order();
        order.setCustomer(customer);
        order.setDeliveryAddress(request.deliveryAddress());
        order.setStatus(OrderStatus.PLACED);

        List<OrderItem> orderItems = new ArrayList<>();
        double total = 0.0;

        for (OrderItemRequest itemReq : request.items()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.menuItemId())
                    .orElseThrow(() -> new RuntimeException("Menu item not found"));

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setMenuItem(menuItem);
            oi.setQuantity(itemReq.quantity());
            oi.setPriceAtOrder(menuItem.getPrice());
            orderItems.add(oi);

            total += menuItem.getPrice() * itemReq.quantity();
        }

        order.setItems(orderItems);
        order.setTotalAmount(total);
        Order savedOrder = orderRepository.save(order);

        // Push new order instantly to the Kitchen Dashboard
        messagingTemplate.convertAndSend("/topic/orders", savedOrder);

        return savedOrder;
    }

    // Kitchen Admin: view all orders (newest first)
    @GetMapping
    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    // Kitchen Admin: update status (PLACED -> PREPARING -> READY_FOR_PICKUP -> DELIVERED)
    @PatchMapping("/{orderId}/status")
    public Order updateStatus(@PathVariable Long orderId, @RequestParam OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setStatus(status);
        Order updatedOrder = orderRepository.save(order);

        // Push update to Kitchen AND to that specific Customer's tracking screen
        messagingTemplate.convertAndSend("/topic/orders", updatedOrder);
        messagingTemplate.convertAndSend("/topic/order/" + orderId, updatedOrder);

        return updatedOrder;
    }

    // Kitchen Admin: assign a private in-house delivery rider
    @PatchMapping("/{orderId}/assign-rider")
    public Order assignRider(@PathVariable Long orderId, @RequestParam Long riderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        User rider = userRepository.findById(riderId)
                .orElseThrow(() -> new RuntimeException("Rider not found"));
        order.setDeliveryRider(rider);
        order.setStatus(OrderStatus.OUT_FOR_DELIVERY);
        Order updatedOrder = orderRepository.save(order);

        // Push update to Kitchen, Customer, and the assigned Rider
        messagingTemplate.convertAndSend("/topic/orders", updatedOrder);
        messagingTemplate.convertAndSend("/topic/order/" + orderId, updatedOrder);
        messagingTemplate.convertAndSend("/topic/rider/" + riderId, updatedOrder);

        return updatedOrder;
    }
    
    

	public OrderController(OrderRepository orderRepository, UserRepository userRepository,
			MenuItemRepository menuItemRepository, SimpMessagingTemplate messagingTemplate) {
		super();
		this.orderRepository = orderRepository;
		this.userRepository = userRepository;
		this.menuItemRepository = menuItemRepository;
		this.messagingTemplate = messagingTemplate;
	}
	
	
	
	
	@PatchMapping("/{id}/rating")
	public ResponseEntity<Order> rateOrder(
	        @PathVariable Long id,
	        @RequestParam Integer rating) {
	    if (rating < 1 || rating > 5) {
	        return ResponseEntity.badRequest().build();
	    }
	    Order order = orderRepository.findById(id)
	            .orElseThrow(() -> new RuntimeException("Order not found"));
	    order.setRating(rating);
	    Order saved = orderRepository.save(order);
	    messagingTemplate.convertAndSend("/topic/orders", saved);
	    return ResponseEntity.ok(saved);
	}
}