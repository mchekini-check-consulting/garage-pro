package com.autopro.controller;

import com.autopro.entity.EntreeMarchandise;
import com.autopro.entity.MouvementStock;
import com.autopro.entity.Produit;
import com.autopro.repository.EntreeMarchandiseRepository;
import com.autopro.repository.MouvementStockRepository;
import com.autopro.repository.ProduitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/entreemarchandises")
@RequiredArgsConstructor
public class EntreeMarchandiseController {

    private final EntreeMarchandiseRepository entreeMarchandiseRepository;
    private final ProduitRepository produitRepository;
    private final MouvementStockRepository mouvementStockRepository;

    @GetMapping
    public List<EntreeMarchandise> getAll(@RequestParam(required = false) String fournisseurId) {
        if (fournisseurId != null && !fournisseurId.isEmpty()) {
            return entreeMarchandiseRepository.findByFournisseurId(fournisseurId);
        }
        return entreeMarchandiseRepository.findAllOrderByDateDesc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<EntreeMarchandise> getById(@PathVariable String id) {
        return entreeMarchandiseRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public EntreeMarchandise create(@RequestBody EntreeMarchandise entree) {
        entree.setDate(LocalDateTime.now());
        entree.setReference(generateReference());

        // Sauvegarder l'entrée
        EntreeMarchandise savedEntree = entreeMarchandiseRepository.save(entree);

        // Mettre à jour le stock des produits et créer les mouvements
        if (entree.getProduits() != null) {
            for (EntreeMarchandise.LigneEntree ligne : entree.getProduits()) {
                produitRepository.findById(ligne.getProduitId()).ifPresent(produit -> {
                    int stockAvant = produit.getStock() != null ? produit.getStock() : 0;
                    int stockApres = stockAvant + ligne.getQuantite();
                    produit.setStock(stockApres);
                    produitRepository.save(produit);

                    // Créer le mouvement de stock
                    MouvementStock mouvement = new MouvementStock();
                    mouvement.setDate(LocalDateTime.now());
                    mouvement.setType("entree");
                    mouvement.setRaison(entree.getRaison());
                    mouvement.setProduitId(produit.getId());
                    mouvement.setProduitNom(produit.getNom());
                    mouvement.setProduitReference(produit.getReference());
                    mouvement.setQuantite(ligne.getQuantite());
                    mouvement.setPrixUnitaire(ligne.getPrixUnitaire());
                    mouvement.setReferenceDocument(savedEntree.getReference());
                    mouvement.setDocumentId(savedEntree.getId());
                    mouvement.setStockAvant(stockAvant);
                    mouvement.setStockApres(stockApres);
                    mouvementStockRepository.save(mouvement);
                });
            }
        }

        return savedEntree;
    }

    @PutMapping("/{id}")
    public ResponseEntity<EntreeMarchandise> update(@PathVariable String id, @RequestBody EntreeMarchandise entree) {
        return entreeMarchandiseRepository.findById(id)
                .map(existing -> {
                    existing.setRaison(entree.getRaison());
                    existing.setFournisseurId(entree.getFournisseurId());
                    existing.setCommentaire(entree.getCommentaire());
                    existing.setProduits(entree.getProduits());
                    existing.setTotalMontant(entree.getTotalMontant());
                    return ResponseEntity.ok(entreeMarchandiseRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (entreeMarchandiseRepository.existsById(id)) {
            entreeMarchandiseRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private String generateReference() {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long count = entreeMarchandiseRepository.count() + 1;
        return String.format("ENT-%s-%04d", date, count);
    }
}
