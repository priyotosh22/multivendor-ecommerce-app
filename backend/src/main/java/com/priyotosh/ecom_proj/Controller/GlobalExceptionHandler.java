package com.priyotosh.ecom_proj.Controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {


    //GlobalExceptionHandler for handling IllegalArgumentException and returning a 409 Conflict status with the exception message in the response body.
    // It is used to handle cases where an illegal argument is passed to a method, allowing the application to respond with a meaningful error message and appropriate HTTP status code.
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> handleIllegalArgumentException(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(ex.getMessage());
    }

    // It used to handle exceptions of type ResponseStatusException, which is a common exception used in Spring to indicate specific HTTP status codes and reasons for errors.
    // When such an exception is thrown, this method captures it and constructs a ResponseEntity with the appropriate HTTP status code and reason message extracted from the exception.
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<String> handleResponseStatusException(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(ex.getReason());
    }
}


//The real flow is:
//        1.User enters email/password in React frontend.
//        2.Frontend sends them to backend:
//             POST /api/auth/login
//        3.Backend checks database:
//        •Does this email exist?
//        •Does the password match the saved encoded password?
//      In your code:
//          Users user = userRepo.findByEmail(loginUser.getEmail())
//          and:
//          passwordEncoder.matches(loginUser.getPassword(), user.getPassword())
//        4.If email/password are wrong:
//          •Backend returns 401 Unauthorized
//          •No token is created
//          •Frontend shows Invalid email or password
//        5.If email/password are correct:
//          •Backend creates JWT token
//          •Backend sends token to frontend
//          •Frontend stores token in localStorage
//        6.Later, when frontend calls protected APIs, it sends token in header:
//              Authorization: Bearer <token>
//        7.Backend checks/validates the JWT token on those protected requests.
//          So the frontend only stores and sends the token. The backend verifies the token.

//Short version:
//              Login time:
//              Frontend sends email/password -> Backend checks -> Backend creates token
//
//              After login:
//              Frontend sends token -> Backend validates token -> API allowed