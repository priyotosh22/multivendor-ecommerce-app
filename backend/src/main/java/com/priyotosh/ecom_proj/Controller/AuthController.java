package com.priyotosh.ecom_proj.Controller;

import com.priyotosh.ecom_proj.Entity.Users;
import com.priyotosh.ecom_proj.Repo.UserRepo;
import com.priyotosh.ecom_proj.Service.JwtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @PostMapping("/register-customer")
    public String registerCustomer(@RequestBody Users user) {
//       The Flow--> 1. Check if email already exists.
//                   2. If exists, stop registration.
//                   3. If not exists, encode password.
//                   4. Set role as CUSTOMER.
//                   5. Set status as ACTIVE.
//                   6. Save seller.
        if (userRepo.findByEmail(user.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Account already created. Please login.");       //For handle this GlobalExceptionHandler is created
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole("CUSTOMER");
        user.setStatus("ACTIVE");

        userRepo.save(user);
        return "Customer registered successfully";
    }

    // Seller request pending
    @PostMapping("/register-seller")
    public String registerSeller(@RequestBody Users user) {
//       The Flow--> 1. Check if email already exists.
//                   2. If exists, stop registration.
//                   3. If not exists, encode password.
//                   4. Set role as SELLER.
//                   5. Set status as PENDING.
//                   6. Save seller.
        if (userRepo.findByEmail(user.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Account already created. Please login.");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole("SELLER");
        user.setStatus("PENDING");

        userRepo.save(user);
        return "Seller request submitted";
    }


    //    Login Flow: using email and password
//    Continue with Email
//          ↓
//    User types email/password
//          ↓
//    Frontend sends data to /login
//          ↓
//    Backend checks DB password
//          ↓
//    JWT created

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Users loginUser) {

        Users user = userRepo.findByEmail(loginUser.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(loginUser.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole()
        );

        Map<String, Object> response = new HashMap<>();

        response.put("token", token);
        response.put("id", user.getId());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("status", user.getStatus());
        response.put("shopName", user.getShopName());
        response.put("phone", user.getPhone());
        response.put("address", user.getAddress());

        return response;
    }

    //Admin can see all seller accounts
    @GetMapping("/sellers")
    public List<Map<String, Object>> getAllSellers() {
        return userRepo.findByRole("SELLER")
                .stream()
                .map(this::sellerResponse)
                .toList();
    }

    //Admin can see the pending sellers list that they made
    @GetMapping("/pending-sellers")
    public List<Map<String, Object>> getPendingSellers() {
        return userRepo.findByRoleAndStatus("SELLER", "PENDING")
                .stream()
                .map(this::sellerResponse)
                .toList();
    }

    //Admin can see the rejected sellers list that they made
    @GetMapping("/rejected-sellers")
    public List<Map<String, Object>> getRejectedSellers() {
        return userRepo.findByRoleAndStatus("SELLER", "REJECTED")
                .stream()
                .map(this::sellerResponse)
                .toList();
    }

    @GetMapping("/seller-status")
    public Map<String, Object> getSellerStatus(@RequestParam String email) {
        Users seller = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Seller not found"));

        if (!"SELLER".equals(seller.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This account is not a seller");
        }

        return sellerResponse(seller);
    }


    //admin approves the seller
    @PutMapping("/approve-seller/{id}")
    public String approveSeller(@PathVariable int id) {

        Users seller = userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Seller not found"));

        seller.setStatus("ACTIVE");

        userRepo.save(seller);

        return "Seller approved successfully";
    }

    // admin rejects the seller
    @PutMapping("/reject-seller/{id}")
    public String rejectSeller(@PathVariable int id) {

        Users seller = userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Seller not found"));

        seller.setStatus("REJECTED");

        userRepo.save(seller);

        return "Seller rejected successfully";
    }

    private Map<String, Object> sellerResponse(Users seller) {
        Map<String, Object> response = new HashMap<>();
        response.put("id", seller.getId());
        response.put("email", seller.getEmail());
        response.put("shopName", seller.getShopName());
        response.put("phone", seller.getPhone());
        response.put("address", seller.getAddress());
        response.put("status", seller.getStatus());
        response.put("role", seller.getRole());
        return response;
    }
}
