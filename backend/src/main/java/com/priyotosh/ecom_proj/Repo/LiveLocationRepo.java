package com.priyotosh.ecom_proj.Repo;

import com.priyotosh.ecom_proj.Entity.LiveLocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LiveLocationRepo extends JpaRepository<LiveLocation, Long> {
    Optional<LiveLocation> findByUser_Id(int userId);
    List<LiveLocation> findByRole(String role);
}
