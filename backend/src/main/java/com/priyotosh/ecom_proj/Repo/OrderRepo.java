package com.priyotosh.ecom_proj.Repo;

import com.priyotosh.ecom_proj.Entity.Order;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepo extends JpaRepository<Order, Long> {
    List<Order> findByCustomer_Email(String email);
}
