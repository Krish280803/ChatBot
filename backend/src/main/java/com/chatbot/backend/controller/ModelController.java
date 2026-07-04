package com.chatbot.backend.controller;

import com.chatbot.backend.model.ModelDetail;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/models")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ModelController {

    @Autowired
    private com.chatbot.backend.service.ModelService modelService;

    @GetMapping
    public ResponseEntity<List<ModelDetail>> getAllModels() {
        return ResponseEntity.ok(modelService.getModels());
    }
}
