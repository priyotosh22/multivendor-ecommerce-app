package com.priyotosh.ecom_proj.Controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    @GetMapping("/user/test")
    public String userTest() {
        return "JWT working successfully";
    }
}
