//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.priyotosh.ecom_proj.Service;

import com.priyotosh.ecom_proj.Dto.LocationRequest;
import com.priyotosh.ecom_proj.Entity.Products;
import com.priyotosh.ecom_proj.Entity.Users;
import com.priyotosh.ecom_proj.Repo.ProductRepo;
import com.priyotosh.ecom_proj.Repo.UserRepo;
import java.io.IOException;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProductService {
    @Autowired
    private ProductRepo repo;

    @Autowired
    private LocationService locationService;

    @Autowired
    private UserRepo userRepo;

    public List<Products> getAllProducts() {
        return this.repo.findAll();
    }

    public Products getProduct(int id) {
        return (Products)this.repo.findById(id).orElse((Products) null);
    }

    @Transactional      //Added @Transactional so product and location save happen as one operation.
    public Products addProduct(String sellerEmail, Products product, MultipartFile imageFile, LocationRequest locationRequest) throws IOException {
        Users seller = getLoggedInUser(sellerEmail);
        product.setImageName(imageFile.getOriginalFilename());
        product.setImageType(imageFile.getContentType());
        product.setImageData(imageFile.getBytes());
        Products savedProduct = (Products)this.repo.save(product);

        if (locationRequest != null) {
            locationService.saveLocationForUser(
                    seller,
                    locationRequest.getLatitude(),
                    locationRequest.getLongitude(),
                    locationRequest.getAccuracy()
            );
        }

        return savedProduct;
    }


//    //Added buyProduct(...):
//            ◦
//    //Finds product by id
//            ◦
//    //Checks product exists
//            ◦
//    //Checks stock is available
//            ◦
//    //Reduces stock by 1
//            ◦
//    //Marks product unavailable if stock becomes 0
//            ◦
//    //Saves customer location if location data was provided

    @Transactional
    public Products buyProduct(String customerEmail, int id, LocationRequest locationRequest) {
        Users customer = getLoggedInUser(customerEmail);
        Products product = this.repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        if (!product.isAvailable() || product.getStockQuantity() == null || product.getStockQuantity() <= 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Product is out of stock");
        }

        product.setStockQuantity(product.getStockQuantity() - 1);
        if (product.getStockQuantity() == 0) {
            product.setAvailable(false);
        }

        Products savedProduct = (Products)this.repo.save(product);

        if (locationRequest != null) {
            locationService.saveLocationForUser(
                    customer,
                    locationRequest.getLatitude(),
                    locationRequest.getLongitude(),
                    locationRequest.getAccuracy()
            );
        }

        return savedProduct;
    }

    private Users getLoggedInUser(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login is required");
        }

        return userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    public Products updateProduct(int id, Products product, MultipartFile imageFile) throws IOException {
        product.setId(id);
        product.setImageName(imageFile.getOriginalFilename());
        product.setImageType(imageFile.getContentType());
        product.setImageData(imageFile.getBytes());
        return (Products)this.repo.save(product);
    }

    public void deleteProduct(int id) {
        this.repo.deleteById(id);
    }

    public List<Products> searchProducts(String keyword) {
        return this.repo.searchProducts(keyword);
    }
}
