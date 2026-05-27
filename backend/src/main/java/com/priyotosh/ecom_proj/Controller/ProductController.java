//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.priyotosh.ecom_proj.Controller;

import com.priyotosh.ecom_proj.Dto.LocationRequest;
import com.priyotosh.ecom_proj.Entity.Products;
import com.priyotosh.ecom_proj.Service.ProductService;
import java.io.IOException;
import java.security.Principal;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping({"/api"})
@CrossOrigin
public class  ProductController {
    @Autowired
    private ProductService service;

    @GetMapping({"/products"})
    public ResponseEntity<List<Products>> getAllProducts() {
        return new ResponseEntity<>(this.service.getAllProducts(), HttpStatus.OK);
    }

    @GetMapping({"/product/{id}"})
    public ResponseEntity<Products> getProduct(@PathVariable int id) {
        Products product = this.service.getProduct(id);
        return product != null
                ? new ResponseEntity<>(product, HttpStatus.OK)
                : new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    @PostMapping({"/product"})
    public ResponseEntity<?> addProduct(
            @RequestPart Products product,
            @RequestPart MultipartFile imageFile,
            @RequestPart(required = false) LocationRequest location,
            Principal principal
    ) {
        try {
            Products product1 = this.service.addProduct(getLoggedInEmail(principal), product, imageFile, location);
            return new ResponseEntity<>(product1, HttpStatus.CREATED);
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping({"/product/{id}/buy"})     //So now customer location can be saved only when buying succeeds.
    public ResponseEntity<Products> buyProduct(@PathVariable int id, @RequestBody(required = false) LocationRequest location, Principal principal) {
        Products product = this.service.buyProduct(getLoggedInEmail(principal), id, location);
        return new ResponseEntity<>(product, HttpStatus.OK);
    }

    @GetMapping({"/product/{productId}/image"})
    public ResponseEntity<byte[]> getImageByProductId(@PathVariable int productId) {
        Products product = this.service.getProduct(productId);
        byte[] imageFile = product.getImageData();
        return ResponseEntity.ok().contentType(MediaType.valueOf(product.getImageType())).body(imageFile);
    }

    @PutMapping({"/product/{id}"})
    public ResponseEntity<String> updateProduct(@PathVariable int id, @RequestPart Products product, @RequestPart MultipartFile imageFile) {
        Products product1 = null;

        try {
            product1 = this.service.updateProduct(id, product, imageFile);
        } catch (IOException var6) {
            return new ResponseEntity<>("Failed to update", HttpStatus.BAD_REQUEST);
        }

        return product1 != null
                ? new ResponseEntity<>("Updated", HttpStatus.OK)
                : new ResponseEntity<>("Failed to update", HttpStatus.BAD_REQUEST);

    }

    @DeleteMapping({"/product/{id}"})
    public ResponseEntity<String> deleteProduct(@PathVariable int id) {
        Products product = this.service.getProduct(id);
        if (product != null) {
            this.service.deleteProduct(id);
            return new ResponseEntity<>("Deleted", HttpStatus.OK);
        } else {
            return new ResponseEntity<>("Product not found", HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping({"/products/search"})
    public ResponseEntity<List<Products>> searchProducts(@RequestParam String keyword) {
        List<Products> products = this.service.searchProducts(keyword);
        System.out.println("searching with " + keyword);
        return new ResponseEntity<>(products, HttpStatus.OK);
    }

    private String getLoggedInEmail(Principal principal) {
        if (principal == null || principal.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login is required");
        }

        return principal.getName();
    }
}
