package com.autopro.controller;

import com.autopro.entity.Produit;
import com.autopro.repository.ProduitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/produits")
@RequiredArgsConstructor
public class ProduitController {

    private final ProduitRepository produitRepository;

    @GetMapping
    public List<Produit> getAll(
            @RequestParam(required = false) String categorieId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean inStock) {

        if (search != null && !search.isEmpty()) {
            return produitRepository.search(search);
        }
        if (categorieId != null && !categorieId.isEmpty()) {
            return produitRepository.findByCategorieId(categorieId);
        }
        if (Boolean.TRUE.equals(inStock)) {
            return produitRepository.findByStockGreaterThan(0);
        }
        return produitRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Produit> getById(@PathVariable String id) {
        return produitRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/low-stock")
    public List<Produit> getLowStock(@RequestParam(defaultValue = "5") Integer threshold) {
        return produitRepository.findLowStock(threshold);
    }

    @PostMapping
    public Produit create(@RequestBody Produit produit) {
        if (produit.getStock() == null) {
            produit.setStock(0);
        }
        return produitRepository.save(produit);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Produit> update(@PathVariable String id, @RequestBody Produit produit) {
        return produitRepository.findById(id)
                .map(existing -> {
                    existing.setNom(produit.getNom());
                    existing.setCodeProduit(produit.getCodeProduit());
                    existing.setReference(produit.getReference());
                    existing.setDescription(produit.getDescription());
                    existing.setCategorieId(produit.getCategorieId());
                    existing.setPrixAchat(produit.getPrixAchat());
                    existing.setPrixVente(produit.getPrixVente());
                    existing.setStock(produit.getStock());
                    existing.setPhoto(produit.getPhoto());
                    existing.setPhotoSecondaire1(produit.getPhotoSecondaire1());
                    existing.setPhotoSecondaire2(produit.getPhotoSecondaire2());
                    existing.setPhotoSecondaire3(produit.getPhotoSecondaire3());
                    return ResponseEntity.ok(produitRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (produitRepository.existsById(id)) {
            produitRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
