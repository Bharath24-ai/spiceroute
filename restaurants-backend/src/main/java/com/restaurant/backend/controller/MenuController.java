package com.restaurant.backend.controller;

import com.restaurant.backend.entity.MenuItem;
import com.restaurant.backend.repository.MenuItemRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/menu")
@CrossOrigin(origins = "http://localhost:5173") // Allows React (Vite) to call this API

public class MenuController {

    private final MenuItemRepository menuItemRepository;

    // Customer: get all available dishes
    @GetMapping
    public List<MenuItem> getAvailableMenu() {
        return menuItemRepository.findByAvailableTrue();
    }

    // Kitchen Admin: get all dishes (including sold out)
    @GetMapping("/all")
    public List<MenuItem> getAllMenu() {
        return menuItemRepository.findAll();
    }

    // Kitchen Admin: add a new dish
    @PostMapping
    public MenuItem addMenuItem(@RequestBody MenuItem item) {
        return menuItemRepository.save(item);
    }

    // Kitchen Admin: toggle availability (sold out / available)
    @PatchMapping("/{id}/availability")
    public MenuItem toggleAvailability(@PathVariable Long id, @RequestParam boolean available) {
        MenuItem item = menuItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Dish not found"));
        item.setAvailable(available);
        return menuItemRepository.save(item);
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMenuItem(@PathVariable Long id) {
        menuItemRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<MenuItem> updateMenuItem(@PathVariable Long id, @RequestBody MenuItem updated) {
        return menuItemRepository.findById(id).map(item -> {
            item.setName(updated.getName());
            item.setDescription(updated.getDescription());
            item.setPrice(updated.getPrice());
            item.setCategory(updated.getCategory());
            return ResponseEntity.ok(menuItemRepository.save(item));
        }).orElse(ResponseEntity.notFound().build());
    }

	public MenuController(MenuItemRepository menuItemRepository) {
		super();
		this.menuItemRepository = menuItemRepository;
	}
}