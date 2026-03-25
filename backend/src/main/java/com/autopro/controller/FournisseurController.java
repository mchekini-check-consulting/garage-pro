package com.autopro.controller;

import com.autopro.entity.Fournisseur;
import com.autopro.repository.FournisseurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fournisseurs")
@RequiredArgsConstructor
public class FournisseurController {

    private final FournisseurRepository fournisseurRepository;

    @GetMapping
    public List<Fournisseur> getAll() {
        return fournisseurRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Fournisseur> getById(@PathVariable String id) {
        return fournisseurRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Fournisseur create(@RequestBody Fournisseur fournisseur) {
        return fournisseurRepository.save(fournisseur);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Fournisseur> update(@PathVariable String id, @RequestBody Fournisseur fournisseur) {
        return fournisseurRepository.findById(id)
                .map(existing -> {
                    existing.setRaisonSociale(fournisseur.getRaisonSociale());
                    existing.setNomContact(fournisseur.getNomContact());
                    existing.setPrenomContact(fournisseur.getPrenomContact());
                    existing.setEmail(fournisseur.getEmail());
                    existing.setTelephone(fournisseur.getTelephone());
                    existing.setLocalisation(fournisseur.getLocalisation());
                    return ResponseEntity.ok(fournisseurRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (fournisseurRepository.existsById(id)) {
            fournisseurRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
