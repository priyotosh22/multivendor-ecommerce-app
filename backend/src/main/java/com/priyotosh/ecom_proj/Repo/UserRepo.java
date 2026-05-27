package com.priyotosh.ecom_proj.Repo;

import com.priyotosh.ecom_proj.Entity.Users;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepo extends JpaRepository<Users, Integer> {
    Optional<Users> findByEmail(String email);
    List<Users> findByRole(String role);
    List<Users> findByRoleAndStatus(String role, String status);
}
