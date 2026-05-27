package com.priyotosh.ecom_proj.Controller;

import com.priyotosh.ecom_proj.Entity.LiveLocation;
import com.priyotosh.ecom_proj.Repo.LiveLocationRepo;
import com.priyotosh.ecom_proj.Service.LocationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
@CrossOrigin
public class LocationController {

    @Autowired
    private LiveLocationRepo liveLocationRepo;

    @GetMapping
    public List<LiveLocation> getLocations() {
        return liveLocationRepo.findAll();
    }

    @GetMapping("/{role}")
    public ResponseEntity<List<LiveLocation>> getLocationsByRole(@PathVariable String role) {
        return ResponseEntity.ok(liveLocationRepo.findByRole(role.trim().toLowerCase()));
    }

    @PostMapping
    public ResponseEntity<LiveLocation> saveLocation() {
        throw new ResponseStatusException(
                HttpStatus.METHOD_NOT_ALLOWED,
                "Location is saved only after product add or product buy succeeds"
        );
    }
}
