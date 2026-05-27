package com.priyotosh.ecom_proj.Service;

import com.priyotosh.ecom_proj.Entity.LiveLocation;
import com.priyotosh.ecom_proj.Entity.Users;
import com.priyotosh.ecom_proj.Repo.LiveLocationRepo;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LocationService {
    @Autowired
    private LiveLocationRepo liveLocationRepo;

    public LiveLocation saveLocationForUser(Users user, Double latitude, Double longitude, Integer accuracy) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login is required");
        }
        if (latitude == null || longitude == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Latitude and longitude are required");
        }

        LiveLocation location = liveLocationRepo.findByUser_Id(user.getId()).orElseGet(LiveLocation::new);
        location.setUser(user);
        location.setRole(normalizeRole(user.getRole()));
        location.setLatitude(roundCoordinate(latitude));
        location.setLongitude(roundCoordinate(longitude));
        location.setAccuracy(accuracy);
        location.setUpdatedAt(Instant.now());

        return liveLocationRepo.save(location);
    }

    private String normalizeRole(String role) {
        if (role == null || role.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role is required");
        }

        return role.trim().toLowerCase();
    }

    private Double roundCoordinate(Double coordinate) {
        return Math.round(coordinate * 1_000_000d) / 1_000_000d;
    }
}
