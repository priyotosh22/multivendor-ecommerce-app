package com.priyotosh.ecom_proj.Controller;

import com.priyotosh.ecom_proj.Dto.OrderRequest;
import com.priyotosh.ecom_proj.Entity.Order;
import com.priyotosh.ecom_proj.Service.OrderService;
import java.security.Principal;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin
public class OrderController {
    @Autowired
    private OrderService orderService;

    @PostMapping("/place")
    public ResponseEntity<Order> placeOrder(@RequestBody OrderRequest request, Principal principal) {
        String customerEmail = getLoggedInEmail(principal);
        Order order = orderService.placeOrder(customerEmail, request);
        return new ResponseEntity<>(order, HttpStatus.CREATED);
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<Order>> getMyOrders(Principal principal) {
        String customerEmail = getLoggedInEmail(principal);
        return ResponseEntity.ok(orderService.getOrdersForCustomer(customerEmail));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> getMyOrder(@PathVariable Long id, Principal principal) {
        String customerEmail = getLoggedInEmail(principal);
        return ResponseEntity.ok(orderService.getOrderForCustomer(id, customerEmail));
    }

    private String getLoggedInEmail(Principal principal) {
        if (principal == null || principal.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login is required");
        }

        return principal.getName();
    }
}
