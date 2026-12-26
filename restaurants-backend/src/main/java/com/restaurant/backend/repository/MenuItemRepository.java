package com.restaurant.backend.repository;



import com.restaurant.backend.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    List<MenuItem> findByAvailableTrue(); // Shows customers only dishes currently in stock
}