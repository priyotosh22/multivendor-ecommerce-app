package com.priyotosh.ecom_proj.Service;

import com.priyotosh.ecom_proj.Dto.OrderRequest;
import com.priyotosh.ecom_proj.Entity.Order;
import com.priyotosh.ecom_proj.Entity.OrderItem;
import com.priyotosh.ecom_proj.Entity.OrderStatus;
import com.priyotosh.ecom_proj.Entity.Products;
import com.priyotosh.ecom_proj.Entity.Users;
import com.priyotosh.ecom_proj.Repo.OrderRepo;
import com.priyotosh.ecom_proj.Repo.ProductRepo;
import com.priyotosh.ecom_proj.Repo.UserRepo;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private LocationService locationService;

    @Transactional
    public Order placeOrder(String customerEmail, OrderRequest request) {
        if (request.getProductId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product id is required");
        }

        int quantity = request.getQuantity() == null ? 1 : request.getQuantity();
        if (quantity <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantity must be greater than zero");
        }

        if (request.getDeliveryAddress() == null || request.getDeliveryAddress().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Delivery address is required");
        }

        Users customer = userRepo.findByEmail(customerEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        Products product = productRepo.findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        if (!product.isAvailable() || product.getStockQuantity() == null || product.getStockQuantity() < quantity) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Product is out of stock");
        }

        BigDecimal price = product.getPrice();
        if (price == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Product price is missing");
        }

        product.setStockQuantity(product.getStockQuantity() - quantity);
        if (product.getStockQuantity() == 0) {
            product.setAvailable(false);
        }
        productRepo.save(product);

        BigDecimal lineTotal = price.multiply(BigDecimal.valueOf(quantity));

        Order order = new Order();
        order.setCustomer(customer);
        order.setStatus(OrderStatus.PLACED);
        order.setTotalAmount(lineTotal);
        order.setDeliveryAddress(request.getDeliveryAddress().trim());
        order.setDeliveryLatitude(roundCoordinate(request.getLatitude()));
        order.setDeliveryLongitude(roundCoordinate(request.getLongitude()));
        order.setDeliveryAccuracy(request.getAccuracy());
        order.setCreatedAt(Instant.now());

        OrderItem item = new OrderItem();
        item.setProduct(product);
        item.setQuantity(quantity);
        item.setPriceAtPurchase(price);
        item.setLineTotal(lineTotal);
        order.addItem(item);

        Order savedOrder = orderRepo.save(order);

        if (request.getLatitude() != null && request.getLongitude() != null) {
            locationService.saveLocationForUser(customer, request.getLatitude(), request.getLongitude(), request.getAccuracy());
        }

        return savedOrder;
    }

    public List<Order> getOrdersForCustomer(String customerEmail) {
        return orderRepo.findByCustomer_Email(customerEmail);
    }

    public Order getOrderForCustomer(Long orderId, String customerEmail) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        if (order.getCustomer() == null || !customerEmail.equals(order.getCustomer().getEmail())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot view this order");
        }

        return order;
    }

    private Double roundCoordinate(Double coordinate) {
        if (coordinate == null) {
            return null;
        }

        return Math.round(coordinate * 1_000_000d) / 1_000_000d;
    }
}
