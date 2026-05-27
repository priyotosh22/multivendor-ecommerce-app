package com.priyotosh.ecom_proj.Dto;

public class LocationRequest {
    private String role;
    private Double latitude;
    private Double longitude;
    private Integer accuracy;

    public String getRole() {
        return role;
    }

    public Double getLatitude() {
        return latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public Integer getAccuracy() {
        return accuracy;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public void setAccuracy(Integer accuracy) {
        this.accuracy = accuracy;
    }
}


//I created the Dto folder to hold request/response data classes that are not database entities.
//LocationRequest is not a table. It is only the shape of data coming from the frontend:
//        {
//        "latitude": 22.5726,
//        "longitude": 88.3639,
//        "accuracy": 20
//        }
//So it should not be inside Entity, because Entity classes are for database tables like:
//•Products
//•Users
//•LiveLocation
//Dto means Data Transfer Object. It is used for API data moving between frontend and backend.

//it is used by:
//•ProductController
//•ProductService
//•LocationController
//to receive location values from API requests.
//This keeps the project cleaner:
//   •Entity = database table classes
//   •Repo = database access
//   •Service = business logic
//   •Controller = API endpoints
//   •Dto = request/response body classes
//Before, LocationRequest was inside LocationController as an inner class. I moved it to Dto because now more than one class needs to use it.