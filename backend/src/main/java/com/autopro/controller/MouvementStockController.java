package com.autopro.controller;

import com.autopro.entity.MouvementStock;
import com.autopro.repository.MouvementStockRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mouvementstocks")
@RequiredArgsConstructor
public class MouvementStockController {

    private final MouvementStockRepository mouvementStockRepository;

    @GetMapping
    public List<MouvementStock> getAll(
            @RequestParam(required = false) String produitId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false, defaultValue = "0") int limit) {

        if (limit > 0) {
            return mouvementStockRepository.findRecentMovements(limit);
        }
        if (produitId != null && !produitId.isEmpty()) {
            return mouvementStockRepository.findByProduitId(produitId);
        }
        if (type != null && !type.isEmpty()) {
            return mouvementStockRepository.findByType(type);
        }
        return mouvementStockRepository.findAllOrderByDateDesc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<MouvementStock> getById(@PathVariable String id) {
        return mouvementStockRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public MouvementStock create(@RequestBody MouvementStock mouvement) {
        return mouvementStockRepository.save(mouvement);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MouvementStock> update(@PathVariable String id, @RequestBody MouvementStock mouvement) {
        return mouvementStockRepository.findById(id)
                .map(existing -> {
                    existing.setType(mouvement.getType());
                    existing.setRaison(mouvement.getRaison());
                    existing.setProduitId(mouvement.getProduitId());
                    existing.setProduitNom(mouvement.getProduitNom());
                    existing.setProduitReference(mouvement.getProduitReference());
                    existing.setQuantite(mouvement.getQuantite());
                    existing.setPrixUnitaire(mouvement.getPrixUnitaire());
                    existing.setReferenceDocument(mouvement.getReferenceDocument());
                    existing.setDocumentId(mouvement.getDocumentId());
                    existing.setStockAvant(mouvement.getStockAvant());
                    existing.setStockApres(mouvement.getStockApres());
                    return ResponseEntity.ok(mouvementStockRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (mouvementStockRepository.existsById(id)) {
            mouvementStockRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
