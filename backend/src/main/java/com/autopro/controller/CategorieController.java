package com.autopro.controller;

import com.autopro.entity.Categorie;
import com.autopro.repository.CategorieRepository;
import com.autopro.repository.ProduitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategorieController {

    private final CategorieRepository categorieRepository;
    private final ProduitRepository produitRepository;

    @GetMapping
    public List<Map<String, Object>> getAll() {
        return categorieRepository.findAll().stream().map(cat -> {
            Map<String, Object> result = new HashMap<>();
            result.put("id", cat.getId());
            result.put("nom", cat.getNom());
            result.put("description", cat.getDescription());
            result.put("image", cat.getImage());
            result.put("produitsCount", produitRepository.findByCategorieId(cat.getId()).size());
            return result;
        }).toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Categorie> getById(@PathVariable String id) {
        return categorieRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Categorie create(@RequestBody Categorie categorie) {
        return categorieRepository.save(categorie);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Categorie> update(@PathVariable String id, @RequestBody Categorie categorie) {
        return categorieRepository.findById(id)
                .map(existing -> {
                    existing.setNom(categorie.getNom());
                    existing.setDescription(categorie.getDescription());
                    existing.setImage(categorie.getImage());
                    return ResponseEntity.ok(categorieRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (categorieRepository.existsById(id)) {
            categorieRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
