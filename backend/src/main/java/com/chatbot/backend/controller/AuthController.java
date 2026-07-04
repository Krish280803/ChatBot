package com.chatbot.backend.controller;

import com.chatbot.backend.model.User;
import com.chatbot.backend.model.UserRole;
import com.chatbot.backend.payload.AuthRequest;
import com.chatbot.backend.payload.AuthResponse;
import com.chatbot.backend.payload.RegisterRequest;
import com.chatbot.backend.repository.UserRepository;
import com.chatbot.backend.security.CustomUserDetails;
import com.chatbot.backend.security.JwtUtils;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private com.chatbot.backend.service.AuditLoggerService auditLoggerService;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody AuthRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
            String role = userDetails.getAuthorities().stream()
                    .findFirst()
                    .map(item -> item.getAuthority().replace("ROLE_", ""))
                    .orElse("USER");

            auditLoggerService.logEvent(loginRequest.getEmail(), "LOGIN", "Successful login authentication", "SUCCESS");

            return ResponseEntity.ok(new AuthResponse(
                    jwt,
                    userDetails.getId(),
                    userDetails.getName(),
                    userDetails.getUsername(),
                    role
            ));
        } catch (Exception e) {
            auditLoggerService.logEvent(loginRequest.getEmail(), "LOGIN", "Failed login: " + e.getMessage(), "FAILURE");
            throw e;
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            auditLoggerService.logEvent(signUpRequest.getEmail(), "SIGNUP_FAILED", "Email already in use", "FAILURE");
            Map<String, String> response = new HashMap<>();
            response.put("error", "Email is already taken!");
            return ResponseEntity.badRequest().body(response);
        }

        // Create new user's account
        UserRole userRole = UserRole.USER;
        if (signUpRequest.getRole() != null) {
            try {
                userRole = UserRole.valueOf(signUpRequest.getRole().toUpperCase());
            } catch (IllegalArgumentException e) {
                userRole = UserRole.USER;
            }
        }

        User user = new User(
                signUpRequest.getName(),
                signUpRequest.getEmail(),
                encoder.encode(signUpRequest.getPassword()),
                userRole
        );

        userRepository.save(user);

        auditLoggerService.logEvent(signUpRequest.getEmail(), "SIGNUP", "Created new account with role: " + userRole, "SUCCESS");

        Map<String, String> response = new HashMap<>();
        response.put("message", "User registered successfully!");
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }
}
